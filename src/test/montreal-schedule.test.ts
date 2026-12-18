import { describe, expect, it } from "vitest";
import { showMontrealClosureBefore } from "@/lib/location-schedule";

describe("Montreal Easter closure placement", () => {
  it("adds exactly one closure note between Week 7 and Week 8", () => {
    const dates = ["2027-02-08", "2027-02-15", "2027-02-22", "2027-03-01", "2027-03-08", "2027-03-15", "2027-03-22", "2027-04-05", "2027-04-12", "2027-04-19", "2027-04-26", "2027-05-03", "2027-05-10", "2027-05-17"];
    expect(dates.filter(date => showMontrealClosureBefore("Montreal", date))).toEqual(["2027-04-05"]);
  });
  it("leaves all three other choirs unchanged", () => {
    for (const location of ["Hudson", "Saint-Hubert", "Pointe-Claire"]) {
      expect(showMontrealClosureBefore(location, "2027-04-05")).toBe(false);
    }
  });
});