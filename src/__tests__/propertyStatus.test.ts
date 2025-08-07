import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getPropertyStatus } from "../propertyStatus";
import { parse } from "csv-parse/sync";
import fs from "fs";
import path from "path";
import { Property, PropertyStatus, Tenant } from "../types/propertyInterfaces";

vi.mock("fs", async () => {
  const actual = await vi.importActual("fs");
  return {
    ...actual,
    promises: {
      readFile: vi.fn().mockResolvedValue("mock-file-data"),
    },
  };
});

vi.mock("path", async () => {
  const actual = await vi.importActual("path");
  return {
    ...actual,
    join: vi.fn((...args: string[]) => {
      if (args.includes("technical-challenge-tenants-september-2024.csv")) {
        return "/mock/tenants.csv";
      }
      return args.join("/");
    }),
  };
});

vi.mock("csv-parse/sync", async () => {
  const actual = await vi.importActual("csv-parse/sync");
  return {
    ...actual,
    parse: vi.fn(),
  };
});

describe("getPropertyStatus", () => {
  const baseProperty: Property = {
    id: "house-123",
    address: "123 Test Lane",
    postcode: "TEST 123",
    monthlyRentPence: 150000,
    region: "TestRegion",
    capacity: 3,
    tenancyEndDate: "2030-01-01",
  };

  const mockTenants: Tenant[] = [
    {
      id: "t1",
      propertyId: "house-123",
      name: "Tenant One",
      moveInDate: "2022-01-01",
      email: "",
    },
    {
      id: "t2",
      propertyId: "house-123",
      name: "Tenant Two",
      moveInDate: "2022-02-01",
      email: "",
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns PROPERTY_VACANT when no tenants are found for the property", async () => {
    const property = { ...baseProperty };
    // No tenants
    vi.mocked(parse).mockReturnValueOnce([]);
    const status = await getPropertyStatus(property);
    expect(status).toBe(PropertyStatus.PROPERTY_VACANT);
  });

  it("returns PROPERTY_OVERDUE if tenancy is overdue and tenants exist", async () => {
    const overdueProperty: Property = {
      ...baseProperty,
      tenancyEndDate: "2000-01-01", // definitely in the past
    };
    vi.mocked(parse).mockReturnValueOnce(mockTenants as any);
    const status = await getPropertyStatus(overdueProperty);
    expect(status).toBe(PropertyStatus.PROPERTY_OVERDUE);
  });

  it("returns PARTIALLY_VACANT if property has fewer tenants than its capacity and is not overdue", async () => {
    const property = { ...baseProperty, capacity: 5 };
    vi.mocked(parse).mockReturnValueOnce(mockTenants as any);
    const status = await getPropertyStatus(property);
    expect(status).toBe(PropertyStatus.PARTIALLY_VACANT);
  });

  it("returns PROPERTY_ACTIVE if property capacity is filled and it is not overdue", async () => {
    const property = { ...baseProperty, capacity: 2 };
    vi.mocked(parse).mockReturnValueOnce(mockTenants as any);
    const status = await getPropertyStatus(property);
    expect(status).toBe(PropertyStatus.PROPERTY_ACTIVE);
  });

  it("throws an error if reading the file fails", async () => {
    vi.spyOn(fs.promises, "readFile").mockRejectedValueOnce(
      new Error("File error")
    );
    await expect(getPropertyStatus(baseProperty)).rejects.toThrow("File error");
  });
});
