function getCurrentDate(): string {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export interface CampaignFormData {
    title: string;
    description: string;
    theme: string;
    prizeDescription: string;
    startDate: string;
    endDate: string;
}

export const initialCampaignForm: CampaignFormData = {
    title: "",
    description: "",
    theme: "",
    prizeDescription: "",
    startDate: getCurrentDate(),
    endDate: "",
};