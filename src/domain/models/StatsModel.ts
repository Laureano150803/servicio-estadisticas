export interface ClickEvent {
    urlId: string;       // El código corto (Partition Key)
    timestamp: string;   // Fecha y hora del clic (Sort Key)
}

export interface StatsResponse {
    codigo: string;
    totalVisitas: number;
    visitasPorDia: Record<string, number>;
}

export interface IClickRepository {
    getClicks(urlId: string): Promise<ClickEvent[]>;
}