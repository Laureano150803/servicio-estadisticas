import { IClickRepository, StatsResponse } from '../../domain/models/StatsModel';

export class GetStatsUseCase {
    constructor(private readonly clickRepository: IClickRepository) {}

    async execute(urlId: string, filterDate?: string): Promise<StatsResponse> {
        const clicks = await this.clickRepository.getClicks(urlId);

        let filteredClicks = clicks;

        // Si mandan una fecha (ej: "2026-05-19"), filtramos los clics que comiencen con esa fecha
        if (filterDate) {
            filteredClicks = clicks.filter(c => c.timestamp.startsWith(filterDate));
        }

        // Agrupamos por día (extrayendo YYYY-MM-DD del timestamp ISO)
        const visitasPorDia: Record<string, number> = {};
        
        filteredClicks.forEach(click => {
            const day = click.timestamp.split('T')[0];
            visitasPorDia[day] = (visitasPorDia[day] || 0) + 1;
        });

        return {
            codigo: urlId,
            totalVisitas: filteredClicks.length,
            visitasPorDia: visitasPorDia
        };
    }
}