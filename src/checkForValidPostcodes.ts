import path from "path";
import fs from "fs";
import { parse } from "csv-parse/sync";
import * as postcodeValidator from "postcode";
import { Property } from "./types/propertyInterfaces";

export const checkForValidPostcodes = async (): Promise<string[]> => {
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
        if (context.column === "postcode") {
          return value.trim();
        }
        return value;
      },
    }) as Property[];

    const propertiesWithInvalidPostcodes = propertiesParsed.filter(
      (property) => {
        const trimmedPostcode = property.postcode.trim();

        const isValid = postcodeValidator.isValid(trimmedPostcode);

        if (!trimmedPostcode) {
          return !isValid;
        }

        return !isValid;
      }
    );

    const invalidPropertyIds = propertiesWithInvalidPostcodes.map(
      (property) => property.id
    );

    console.log(
      `Found ${invalidPropertyIds.length} properties with invalid postcodes`
    );

    return invalidPropertyIds;
  } catch (error) {
    console.error("Error checking for invalid postcodes:", error);
    throw error;
  }
};
