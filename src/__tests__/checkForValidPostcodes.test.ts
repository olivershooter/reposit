import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { checkForValidPostcodes } from "../checkForValidPostcodes";
import { parse } from "csv-parse/sync";
import fs from "fs";
import { Property } from "../types/propertyInterfaces";
import * as postcodeValidator from "postcode";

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

describe("checkForValidPostcodes", () => {
  const mockProperties: Property[] = [
    {
      id: "house-123",
      address: "123 Test Lane",
      postcode: "AB12 3CD", // valid
      monthlyRentPence: 100000,
      region: "TestRegion",
      capacity: 3,
      tenancyEndDate: "2030-01-01",
    },
    {
      id: "house-456",
      address: "456 Test Lane",
      postcode: "ZZZ AAAAAAA", // invalid?
      monthlyRentPence: 200000,
      region: "TestRegion",
      capacity: 4,
      tenancyEndDate: "2030-01-01",
    },
    {
      id: "house-789",
      address: "789 Test Lane",
      postcode: "", // empty
      monthlyRentPence: 300000,
      region: "TestRegion",
      capacity: 2,
      tenancyEndDate: "2030-01-01",
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns array of invalid property IDs when some postcodes are invalid or empty", async () => {
    const isValidMock = vi.fn((postcode: string) => {
      if (!postcode) return false;
      return postcode === "AB12 3CD";
    });

    vi.mocked(parse).mockReturnValueOnce(mockProperties as any);

    vi.spyOn(postcodeValidator, "isValid").mockImplementation(isValidMock);

    const invalidProps = await checkForValidPostcodes();

    expect(invalidProps).toEqual(["house-456", "house-789"]);
    expect(invalidProps.length).toBe(2);
  });

  it("returns an empty array when all postcodes are valid", async () => {
    const isValidMock = vi.fn().mockReturnValue(true);

    vi.mocked(parse).mockReturnValueOnce(mockProperties as any);
    vi.spyOn(postcodeValidator, "isValid").mockImplementation(isValidMock);

    const invalidProps = await checkForValidPostcodes();
    expect(invalidProps).toEqual([]);
  });

  it("throws an error if reading file fails", async () => {
    vi.spyOn(fs.promises, "readFile").mockRejectedValueOnce(
      new Error("File error")
    );

    await expect(checkForValidPostcodes()).rejects.toThrow("File error");
  });

  it("handles the case where parse returns an empty array", async () => {
    vi.mocked(parse).mockReturnValueOnce([]);

    const invalidProps = await checkForValidPostcodes();
    expect(invalidProps).toEqual([]);
  });
});
