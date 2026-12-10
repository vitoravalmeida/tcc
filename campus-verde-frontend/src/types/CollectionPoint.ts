export interface CollectionPoint {
    id: string;
    name: string;
    description: string;
    type: "DRY" | "RECYCLABLE";
    x: number;
    y: number;
}