import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDbClickRepository } from '../adapters/DynamoDbClickRepository';
import { GetStatsUseCase } from '../../application/useCases/GetStatsUseCase';

const repository = new DynamoDbClickRepository();
const useCase = new GetStatsUseCase(repository);

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        const codigo = event.pathParameters?.codigo;
        // Capturamos el filtro de fecha si viene en la URL (ej: /stats/12345?fecha=2026-05-19)
        const fechaFiltro = event.queryStringParameters?.fecha;

        if (!codigo) {
            return { statusCode: 400, body: JSON.stringify({ error: "Código no proporcionado en la URL" }) };
        }

        const stats = await useCase.execute(codigo, fechaFiltro);

        return {
            statusCode: 200,
            headers: { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*' // CORS importante para estadísticas
            },
            body: JSON.stringify(stats)
        };

    } catch (error) {
        console.error("Error obteniendo estadísticas:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "Error interno del servidor" })
        };
    }
};