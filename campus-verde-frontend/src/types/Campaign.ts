
export const CampaignStatus = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
  REJECTED: "REJECTED",
  FINISHED: "FINISHED",
} as const;

export type CampaignStatus =
  (typeof CampaignStatus)[keyof typeof CampaignStatus];

export const Themes = {
  RECYCLING: "Reciclagem",
  REFORESTATION: "Reflorestamento",
  WATER_CONSERVATION: "Economia de Água",
  ENERGY_CONSERVATION: "Economia de Energia",
} as const;

export type Themes =
  (typeof Themes)[keyof typeof Themes];
