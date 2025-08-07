import path from "path";
import fs from "fs";
import { parse } from "csv-parse/sync";
import { Property, RentUnit, Tenant } from "./types/propertyInterfaces";

export const calculateMonthlyRentPerTenant = async (
  propertyId: string,
  unit: RentUnit = "pence"
): Promise<number> => {
  try {
    console.log(
      `Calculating monthly rent per tenant for property: ${propertyId}`
    );

    const propertyFilePath = path.join(
      process.cwd(),
      "src",
      "assets",
      "technical-challenge-properties-september-2024.csv"
    );

    const tenantFilePath = path.join(
      process.cwd(),
      "src",
      "assets",
      "technical-challenge-tenants-september-2024.csv"
    );

    const propertyFileContent = await fs.promises.readFile(
      propertyFilePath,
      "utf-8"
    );

    const tenantFileContent = await fs.promises.readFile(
      tenantFilePath,
      "utf-8"
    );

    const propertiesParsed = parse(propertyFileContent, {
      columns: true,
      skip_empty_lines: true,
      cast: (value, context) => {
        if (context.column === "monthlyRentPence") {
          return parseInt(value, 10);
        }
        return value;
      },
    }) as Property[];

    const tenantsParsed = parse(tenantFileContent, {
      columns: true,
      skip_empty_lines: true,
    }) as Tenant[];

    const property = propertiesParsed.find(
      (property) => property.id === propertyId
    );

    const tenants = tenantsParsed.filter(
      (tenant) => tenant.propertyId === propertyId
    );

    if (!property) {
      throw new Error(`Property with ID ${propertyId} not found`);
    }

    if (tenants.length === 0) {
      throw new Error(`No tenants found for property with ID ${propertyId}`);
    }

    const rentPerTenant = property.monthlyRentPence / tenants.length;

    console.log(`Found ${tenants.length} tenants for property ${propertyId}`);

    const calculateToPounds = (): number => {
      return parseFloat((rentPerTenant / 100).toFixed(2));
    };

    return unit === "pounds" ? calculateToPounds() : rentPerTenant;
  } catch (error) {
    console.error("Error calculating monthly rent per tenant:", error);

    throw error;
  }
};
