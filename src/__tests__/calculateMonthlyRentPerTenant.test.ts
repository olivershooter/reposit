import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { calculateMonthlyRentPerTenant } from "../calculateMonthlyRentPerTenant";
import { Property, Tenant } from "../types/propertyInterfaces";
import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";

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
      if (args.includes("technical-challenge-properties-september-2024.csv")) {
        return "/mock/properties.csv";
      } else if (
        args.includes("technical-challenge-tenants-september-2024.csv")
      ) {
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

describe("calculateMonthlyRentPerTenant", () => {
  const mockProperty: Property = {
    id: "house-123",
    address: "123 Test Lane",
    postcode: "T1 EST",
    monthlyRentPence: 150_000, // £1,500
    region: "London",
    capacity: 3,
    tenancyEndDate: "2025-12-31",
  };

  const mockTenants: Tenant[] = [
    {
      id: "t1",
      propertyId: "house-123",
      name: "John Doe",
      moveInDate: "2022-03-01",
      email: "",
    },
    {
      id: "t2",
      propertyId: "house-123",
      name: "Jane Doe",
      moveInDate: "2022-04-01",
      email: "",
    },
    {
      id: "t3",
      propertyId: "flat-456",
      name: "Jack Smith",
      moveInDate: "2023-01-01",
      email: "",
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(parse)
      .mockReset()
      .mockReturnValueOnce([mockProperty] as any)
      .mockReturnValueOnce(
        mockTenants.filter((t) => t.propertyId === "house-123") as any
      );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("divides rent evenly between tenants in pence", async () => {
    const result = await calculateMonthlyRentPerTenant("house-123");
    expect(result).toBe(75_000);
  });

  it("returns pounds when requested", async () => {
    vi.mocked(parse)
      .mockReset()
      .mockReturnValueOnce([mockProperty] as any)
      .mockReturnValueOnce(
        mockTenants.filter((t) => t.propertyId === "house-123") as any
      );

    const result = await calculateMonthlyRentPerTenant("house-123", "pounds");
    expect(result).toBe(750);
  });

  it("throws when property missing", async () => {
    vi.mocked(parse)
      .mockReset()
      .mockReturnValueOnce([] as any)
      .mockReturnValueOnce([] as any);

    await expect(calculateMonthlyRentPerTenant("unknown")).rejects.toThrow(
      "Property with ID unknown not found"
    );
  });

  it("throws when no tenants found", async () => {
    vi.mocked(parse)
      .mockReset()
      .mockReturnValueOnce([mockProperty] as any)
      .mockReturnValueOnce([] as any);

    await expect(calculateMonthlyRentPerTenant("house-123")).rejects.toThrow(
      "No tenants found for property with ID house-123"
    );
  });

  it("filters tenants correctly", async () => {
    const extendedTenants = [
      ...mockTenants,
      {
        id: "t4",
        propertyId: "house-123",
        name: "Dana Scully",
        moveInDate: "2023-02-01",
        email: "dana@example.com",
      },
    ];

    vi.mocked(parse)
      .mockReset()
      .mockReturnValueOnce([mockProperty] as any)
      .mockReturnValueOnce(extendedTenants as any);

    const result = await calculateMonthlyRentPerTenant("house-123");
    expect(result).toBe(50_000);
  });
});
