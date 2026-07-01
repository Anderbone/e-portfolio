import {
  phaseFourTableNames,
  phaseEightTableNames,
  phaseFiveTableNames,
  phaseNineTableNames,
  phaseSevenTableNames,
  phaseSixTableNames,
  phaseTenTableNames,
  phaseOneTableNames,
  phaseThreeTableNames,
  phaseTwoTableNames,
  schema
} from "./schema.js";

export function createSchemaTestContext() {
  return {
    phaseOneTableNames,
    phaseTwoTableNames,
    phaseThreeTableNames,
    phaseFourTableNames,
    phaseFiveTableNames,
    phaseNineTableNames,
    phaseEightTableNames,
    phaseSevenTableNames,
    phaseSixTableNames,
    phaseTenTableNames,
    schema
  };
}
