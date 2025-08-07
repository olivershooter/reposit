import path from "path";
import fs from "fs";
import { parse } from "csv-parse/sync";
import { Property, PropertyStatus, Tenant } from "./types/propertyInterfaces";

export const getPropertyStatus = async (
  property: Property
): Promise<PropertyStatus> => {
  try {
    const tenantFilePath = path.join(
      process.cwd(),
      "src",
      "assets",
      "technical-challenge-tenants-september-2024.csv"
    );

    const tenantFileContent = await fs.promises.readFile(
      tenantFilePath,
      "utf-8"
    );

    const tenantsParsed = parse(tenantFileContent, {
      columns: true,
      skip_empty_lines: true,
    }) as Tenant[];

    const propertyTenants = tenantsParsed.filter(
      (tenant) => tenant.propertyId === property.id
    );

    const currentDate = new Date();
    const tenancyEndDate = new Date(property.tenancyEndDate);

    const isTenancyOverdue = currentDate > tenancyEndDate;

    if (propertyTenants.length === 0) {
      return PropertyStatus.PROPERTY_VACANT;
    } else if (isTenancyOverdue && propertyTenants.length > 0) {
      return PropertyStatus.PROPERTY_OVERDUE;
    } else if (
      property.capacity > 0 &&
      propertyTenants.length < property.capacity
    ) {
      return PropertyStatus.PARTIALLY_VACANT;
    } else {
      return PropertyStatus.PROPERTY_ACTIVE;
    }
  } catch (error) {
    console.error("Error determining property status: ", error);
    throw error;
  }
};
