import { runSpecificRegion } from "./getAverageRentByRegion";
import { calculateMonthlyRentPerTenant } from "./calculateMonthlyRentPerTenant";
import { checkForValidPostcodes } from "./checkForValidPostcodes";
import { getPropertyStatus } from "./propertyStatus";
import readline from "readline";
import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";
import { Property, PropertyStatus } from "./types/propertyInterfaces";
import {
  promptForRegion,
  promptForProperty,
  promptForUnit,
} from "./utils/prompts";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function main() {
  try {
    const args = process.argv.slice(2);
    const command = args[0]?.toLowerCase();

    if (command === "region") {
      console.log("Reading available regions from CSV...");
      const region = await promptForRegion(rl);
      await runSpecificRegion(region);
    } else if (command === "monthly") {
      console.log("Reading available properties from CSV...");
      const propertyId = await promptForProperty(rl);

      if (propertyId) {
        const unit = await promptForUnit(rl);
        const rentPerTenant = await calculateMonthlyRentPerTenant(
          propertyId,
          unit
        );

        console.log(
          `\nMonthly rent per tenant: ${unit === "pounds" ? "£" : ""}${
            unit === "pounds" ? rentPerTenant.toFixed(2) : rentPerTenant
          } ${unit}`
        );
      }
    } else if (command === "validate") {
      console.log("Checking for properties with invalid postcodes...");
      const invalidPropertyIds = await checkForValidPostcodes();

      if (invalidPropertyIds.length === 0) {
        console.log("\nAll properties have valid postcodes.");
      } else {
        console.log("\nProperties with invalid postcodes:");
        invalidPropertyIds.forEach((id, index) => {
          console.log(`${index + 1}. Property ID: ${id}`);
        });
        console.log(
          `\nTotal: ${invalidPropertyIds.length} properties with invalid postcodes`
        );
      }
    } else if (command === "status") {
      console.log("Checking property status...");
      const propertyId = await promptForProperty(rl);

      if (propertyId) {
        try {
          const propertyFilePath = path.join(
            process.cwd(),
            "src",
            "assets",
            "technical-challenge-properties-september-2024.csv"
          );

          const propertyFileContent = await fs.promises.readFile(
            propertyFilePath,
            "utf-8"
          );

          const propertiesParsed = parse(propertyFileContent, {
            columns: true,
            skip_empty_lines: true,
            cast: (value, context) => {
              if (context.column === "monthlyRentPence") {
                return parseInt(value, 10);
              } else if (context.column === "capacity") {
                return parseInt(value, 10);
              }
              return value;
            },
          }) as Property[];

          const property = propertiesParsed.find(
            (property) => property.id === propertyId
          );

          if (!property) {
            throw new Error(`Property with ID ${propertyId} not found`);
          }

          const status = await getPropertyStatus(property);

          console.log(`\nProperty Status: ${status}`);

          switch (status) {
            case PropertyStatus.PROPERTY_VACANT:
              console.log("This property has no tenants.");
              break;
            case PropertyStatus.PARTIALLY_VACANT:
              console.log(
                "This property has some tenants but is not at full capacity."
              );
              break;
            case PropertyStatus.PROPERTY_ACTIVE:
              console.log("This property is fully occupied and active.");
              break;
            case PropertyStatus.PROPERTY_OVERDUE:
              console.log(
                "This property has tenants but the tenancy end date has passed."
              );
              break;
          }
        } catch (error) {
          console.error("Error checking property status:", error);
        }
      }
    } else {
      console.log("Available commands:");
      console.log("region - Calculate average rent by region");
      console.log("monthly - Calculate monthly rent per tenant for a property");
      console.log("validate - Check for properties with invalid postcodes");
      console.log("status - Check the status of a property");
      console.log("To run a command, use: npm <command>");
    }
  } catch (error) {
    console.error("Error:", error);
  } finally {
    rl.close();
  }
}

main();
