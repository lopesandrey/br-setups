/**
 * Simulator configurations
 */
export interface Simulator {
  id: string;
  name: string;
  fileExtensions: string[];
}

export const SIMULATORS: Simulator[] = [
  {
    id: "acc",
    name: "Assetto Corsa Competizione",
    fileExtensions: [".json"],
  },
  {
    id: "ac",
    name: "Assetto Corsa",
    fileExtensions: [".ini"],
  },
  {
    id: "iracing",
    name: "iRacing",
    fileExtensions: [".sto", ".ini"],
  },
  {
    id: "rf2",
    name: "rFactor 2",
    fileExtensions: [".svm", ".json"],
  },
  {
    id: "ams2",
    name: "Automobilista 2",
    fileExtensions: [".svm", ".json"],
  },
  {
    id: "lmu",
    name: "Le Mans Ultimate",
    fileExtensions: [".svm", ".json"],
  },
  {
    id: "f1",
    name: "F1 Series (EA Sports)",
    fileExtensions: [".json", ".xml"],
  },
  {
    id: "gt7",
    name: "Gran Turismo 7",
    fileExtensions: [".json"],
  },
  {
    id: "forza",
    name: "Forza Motorsport",
    fileExtensions: [".json"],
  },
  {
    id: "other",
    name: "Outro",
    fileExtensions: [".ini", ".json", ".txt", ".xml"],
  },
];

/**
 * Get simulator by ID
 */
export const getSimulatorById = (id: string): Simulator | undefined => {
  return SIMULATORS.find((sim) => sim.id === id);
};

/**
 * Get simulator by name
 */
export const getSimulatorByName = (name: string): Simulator | undefined => {
  return SIMULATORS.find(
    (sim) => sim.name.toLowerCase() === name.toLowerCase(),
  );
};
