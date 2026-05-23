import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { IClickRepository, ClickEvent } from "../../domain/models/StatsModel";

export class DynamoDbClickRepository implements IClickRepository {
    private docClient: DynamoDBDocumentClient;
    private tableName: string;

    constructor() {
        const client = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });
        this.docClient = DynamoDBDocumentClient.from(client);
        this.tableName = process.env.CLICKS_TABLE_NAME || "ClicksTable";
    }

    async getClicks(urlId: string): Promise<ClickEvent[]> {
        const command = new QueryCommand({
            TableName: this.tableName,
            KeyConditionExpression: "urlId = :uid",
            ExpressionAttributeValues: {
                ":uid": urlId
            }
        });
        const response = await this.docClient.send(command);
        return (response.Items || []) as ClickEvent[];
    }
}