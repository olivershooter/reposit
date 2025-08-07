import path from "path";
import fs from "fs";
import { parse } from "csv-parse/sync";
import { Property } from "./types/propertyInterfaces";

export const getAverageRentByRegion = async (
  region: string
): Promise<number> => {
  try {
    console.log(`Calculating average rent for region: ${region}`);

    const filePath = path.join(
      process.cwd(),
      "src",
      "assets",
      "technical-challenge-properties-september-2024.csv"
    );

    const fileContent = await fs.promises.readFile(filePath, "utf-8");

    const propertiesParsed = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      cast: (value, context) => {
        if (context.column === "monthlyRentPence") {
          return parseInt(value, 10);
        }
        return value;
      },
    }) as Property[];

    const properties = propertiesParsed.filter(
      (property) => property.region === region
    );

    if (properties.length === 0) {
      console.log(`No properties found for region: ${region}`);
      return 0;
    }

    const totalRent = properties.reduce(
      (sum: number, property: Property) => sum + property.monthlyRentPence,
      0
    );

    const averageRent = totalRent / properties.length;

    console.log(`Found ${properties.length} properties in ${region}`);
    console.log(`Average monthly rent: £${(averageRent / 100).toFixed(2)}`);

    return averageRent;
  } catch (error) {
    console.error("Error calculating average rent:", error);

    throw error;
  }
};

export const getUniqueRegions = async (): Promise<string[]> => {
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

    const regions = [...new Set(properties.map((property) => property.region))];

    return regions.sort();
  } catch (error) {
    console.error("Error reading regions from CSV: ", error);

    throw error;
  }
};

export const runSpecificRegion = async (region: string) => {
  console.log(`Running getAverageRentByRegion for region: ${region}`);

  await getAverageRentByRegion(region);
};
