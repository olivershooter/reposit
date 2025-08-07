import path from "path";
import fs from "fs";
import readline from "readline";
import { getUniqueRegions } from "../getAverageRentByRegion";
import { Property } from "../types/propertyInterfaces";
import { parse } from "csv-parse/sync";

export const promptForRegion = async (
  rl: readline.Interface
): Promise<string> => {
  const availableRegions = await getUniqueRegions();

  return new Promise((resolve) => {
    console.log("\nAvailable regions:");
    availableRegions.forEach((region, index) => {
      console.log(`${index + 1}. ${region}`);
    });

    rl.question("\nEnter region number or name: ", (answer) => {
      const numChoice = parseInt(answer);
      if (
        !isNaN(numChoice) &&
        numChoice >= 1 &&
        numChoice <= availableRegions.length
      ) {
        resolve(availableRegions[numChoice - 1]);
      } else {
        const upperAnswer = answer.toUpperCase();

        const matchedRegion = availableRegions.find(
          (region) => region.toUpperCase() === upperAnswer
        );

        if (matchedRegion) {
          resolve(matchedRegion);
        } else {
          console.log(`Invalid region.`);

          resolve("");
        }
      }
    });
  });
};

export const promptForProperty = async (
  rl: readline.Interface
): Promise<string> => {
  try {
    const filePath = path.join(
      process.cwd(),
      "src",
      "assets",
      "technical-challenge-properties-september-2024.csv"
    );

    const fileContent = await fs.promises.readFile(filePath, "utf-8");

    const properties = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
    }) as Property[];

    return new Promise((resolve) => {
      console.log("\nAvailable properties:");
      properties.forEach((property, index) => {
        console.log(
          `${index + 1}. ID: ${property.id} - Address: ${property.address}`
        );
      });

      rl.question("\nEnter property number or ID: ", (answer) => {
        const numChoice = parseInt(answer);
        if (
          !isNaN(numChoice) &&
          numChoice >= 1 &&
          numChoice <= properties.length
        ) {
          resolve(properties[numChoice - 1].id);
        } else {
          const matchedProperty = properties.find(
            (property) => property.id === answer
          );

          if (matchedProperty) {
            resolve(matchedProperty.id);
          } else {
            console.log(`Invalid property.`);
            resolve("");
          }
        }
      });
    });
  } catch (error) {
    console.error("Error reading properties from CSV: ", error);
    throw error;
  }
};

export const promptForUnit = async (
  rl: readline.Interface
): Promise<"pence" | "pounds"> => {
  return new Promise((resolve) => {
    console.log("\nSelect unit for rent:");
    console.log("1. Pence");
    console.log("2. Pounds");

    rl.question("\nEnter unit number (default: pence): ", (answer) => {
      const numChoice = parseInt(answer);
      if (numChoice === 2) {
        resolve("pounds");
      } else {
        resolve("pence");
      }
    });
  });
};
