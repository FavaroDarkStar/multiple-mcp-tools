export const getFSTool = () => {
    return {
        // https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem
        "filesystem": {
            "transport": "stdio" as const,
            "command": "npx",
            "args": [
              "-y",
              "@modelcontextprotocol/server-filesystem",
              `${process.cwd()}/reports`
            ]
        }
    }
}