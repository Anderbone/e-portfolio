import { getTableName } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { createSchemaTestContext } from "./test-helpers.js";

describe("platform schema", () => {
  it("exports every phase 1-10 table from the full-platform blueprint", () => {
    const {
      phaseOneTableNames,
      phaseTwoTableNames,
      phaseThreeTableNames,
      phaseFourTableNames,
      phaseEightTableNames,
      phaseFiveTableNames,
      phaseNineTableNames,
      phaseSixTableNames,
      phaseSevenTableNames,
      phaseTenTableNames,
      schema
    } = createSchemaTestContext();
    const actualNames = Object.values(schema).map((table) => getTableName(table));

    expect(actualNames).toEqual(
      expect.arrayContaining([
        ...phaseOneTableNames,
        ...phaseTwoTableNames,
        ...phaseThreeTableNames,
        ...phaseFourTableNames,
        ...phaseFiveTableNames,
        ...phaseSixTableNames,
        ...phaseSevenTableNames,
        ...phaseEightTableNames,
        ...phaseNineTableNames,
        ...phaseTenTableNames
      ])
    );
  });
});
