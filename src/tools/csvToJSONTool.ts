import { tool } from "@langchain/core/tools"
import csvtojson from 'csvtojson'
import { z } from 'zod/v3'

export const getCSVTOJSONTool = () => {
    return tool(
        async ({ csvText }) => {
            const result = await csvtojson().fromString(csvText)
            console.log('[getCSVTOJSONTool] Successfully converted CSV to JSON:', result.length, 'records')
            return JSON.stringify(result)
        },
        {
            name: 'csv_to_json',
            description: 'Convert a CSV text to a JSON format',
            schema: z.object({
                csvText: z.string().describe(
                    'CSV data to be converted to JSON format'
                )
            })
        }
    )
}