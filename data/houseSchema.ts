import { z } from "zod";

// Week 6: Five required numeric inputs. The other fields are optional.
export const houseSchema = z.object({
  latitude: z.number({ error: "Enter a latitude." }).min(-90).max(90),
  longitude: z.number({ error: "Enter a longitude." }).min(-180).max(180),
  floorArea: z.number({ error: "Enter heated floor area." }).positive(),
  floors: z.number({ error: "Enter the number of floors." }).int().min(1),
  orientation: z.number({ error: "Enter front orientation." }).min(0).max(359),
  buildingType: z.string(),
  storeyHeight: z.string(),
  wallRsi: z.string(),
  roofRsi: z.string(),
  windowRatio: z.string(),
  airLeakage: z.string(),
  heatingSystem: z.string(),
  ventilation: z.string(),
  heatingSetpoint: z.string(),
  waterHeater: z.string(),
  solarPv: z.string(),
  roofPitch: z.string(),
  roofFacing: z.string(),
  occupants: z.string(),
});

export type HouseInputs = z.infer<typeof houseSchema>;

export const sampleHouse: HouseInputs = {
  latitude: 51.22,
  longitude: -112,
  floorArea: 200,
  floors: 2,
  orientation: 0,
  buildingType: "Single-detached",
  storeyHeight: "",
  wallRsi: "",
  roofRsi: "",
  windowRatio: "",
  airLeakage: "",
  heatingSystem: "",
  ventilation: "",
  heatingSetpoint: "",
  waterHeater: "",
  solarPv: "",
  roofPitch: "",
  roofFacing: "",
  occupants: "",
};

export const emptyHouse: Partial<HouseInputs> = {
  ...sampleHouse,
  latitude: undefined,
  longitude: undefined,
  floorArea: undefined,
  floors: undefined,
  orientation: undefined,
};
