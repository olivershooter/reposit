import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getAverageRentByRegion } from "../getAverageRentByRegion";
import { parse } from "csv-parse/sync";
import fs from "fs";
import path from "path";
import { Property } from "../types/propertyInterfaces";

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

describe("getAverageRentByRegion", () => {
  const mockProperties: Property[] = [
    {
      id: "house-123",
      address: "123 Test Lane",
      postcode: "T1 EST",
      monthlyRentPence: 100_000, // £1,000
      region: "TestRegion",
      capacity: 4,
      tenancyEndDate: "2026-01-01",
    },
    {
      id: "house-456",
      address: "456 Test Lane",
      postcode: "T2 EST",
      monthlyRentPence: 200_000, // £2,000
      region: "TestRegion",
      capacity: 2,
      tenancyEndDate: "2026-01-02",
    },
    {
      id: "house-789",
      address: "789 Test Lane",
      postcode: "NOREG 0",
      monthlyRentPence: 180_000, // £1,800
      region: "NoRegion",
      capacity: 2,
      tenancyEndDate: "2027-01-01",
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns average rent for region when properties exist", async () => {
    vi.mocked(parse).mockReturnValueOnce(mockProperties as any);

    const avgRent = await getAverageRentByRegion("TestRegion");
    expect(avgRent).toBe(150000);
  });

  it("returns 0 if no properties match the given region", async () => {
    vi.mocked(parse).mockReturnValueOnce(mockProperties as any);

    const avgRent = await getAverageRentByRegion("UnknownRegion");
    expect(avgRent).toBe(0);
  });

  it("handles parse returning an empty array (no properties)", async () => {
    vi.mocked(parse).mockReturnValueOnce([]);

    const avgRent = await getAverageRentByRegion("TestRegion");
    expect(avgRent).toBe(0);
  });

  it("throws an error if reading the file fails", async () => {
    vi.spyOn(fs.promises, "readFile").mockRejectedValueOnce(
      new Error("File error")
    );

    await expect(getAverageRentByRegion("TestRegion")).rejects.toThrow(
      "File error"
    );
  });
});
