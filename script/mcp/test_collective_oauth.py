
import asyncio
from urllib.parse import urlparse, parse_qs

import httpx
from pydantic import AnyUrl
from mcp import ClientSession
from mcp.client.auth import (
    OAuthClientProvider,
    TokenStorage,
)
from mcp.client.streamable_http import streamable_http_client
from mcp.shared.auth import (
    OAuthClientMetadata,
    OAuthToken,
    OAuthClientInformationFull,
)

MCP_URL = "https://api.collective.work/mcp/recruiter"


class MemoryStorage(TokenStorage):
    def __init__(self):
        self.tokens = None
        self.client_info = None

    async def get_tokens(self) -> OAuthToken | None:
        return self.tokens

    async def set_tokens(self, tokens: OAuthToken):
        self.tokens = tokens

    async def get_client_info(self) -> OAuthClientInformationFull | None:
        return self.client_info

    async def set_client_info(self, client_info):
        self.client_info = client_info


async def handle_redirect(url: str):
    print("\nOuvre cette URL pour te connecter :")
    print(url)



async def handle_callback() -> tuple[str, str | None]:
    callback_url = input(
        "\nColle ici l'URL complète de redirection : "
    ).strip()

    params = parse_qs(urlparse(callback_url).query)

    if "error" in params:
        raise RuntimeError(
            f"OAuth refusé : {params['error'][0]}"
        )

    if "code" not in params:
        raise ValueError(
            "Code OAuth absent de l'URL de redirection"
        )

    return (
        params["code"][0],
        params.get("state", [None])[0],
    )



async def main():
    oauth = OAuthClientProvider(
        server_url=MCP_URL,
        client_metadata=OAuthClientMetadata(
            client_name="Wenovat MCP Test",
            redirect_uris=[
                AnyUrl("http://localhost:8765/callback")
            ],
            grant_types=[
                "authorization_code",
                "refresh_token",
            ],
            response_types=["code"],
            token_endpoint_auth_method="client_secret_post"
        ),
        storage=MemoryStorage(),
        redirect_handler=handle_redirect,
        callback_handler=handle_callback,
    )

    async with httpx.AsyncClient(
        auth=oauth,
        follow_redirects=True,
        timeout=httpx.Timeout(30.0, read=120.0),
    ) as client:

        async with streamable_http_client(
            MCP_URL,
            http_client=client,
        ) as (read, write, _):

            async with ClientSession(read, write) as session:
                info = await session.initialize()

                context = {
                    "reason": "Tester le sourcing pour Wenovat",
                    "user_intent": (
                        "Rechercher des architectes IT freelances "
                        "pour les missions Wenovat"
                    ),
                }

                for tool_name in [
                    "whoami",
                    "get_usage",
                    "plan_talent_search",
                ]:
                    print(f"\n=== {tool_name} ===")

                    result = await session.call_tool(
                        tool_name,
                        arguments=context,
                    )

                    for block in result.content:
                        if block.type == "text":
                            print(block.text)

                    if result.isError:
                        print("Erreur retournée par Collective")

                print("Connecté :", info.serverInfo.name)

                import json

                context = {
                    "reason": "Tester le sourcing Cloud pour Wenovat",
                    "user_intent": (
                        "Trouver des architectes Cloud freelances "
                        "pour des missions Wenovat"
                    ),
                }

                # Le plan doit être consulté dans cette session
                await session.call_tool(
                    "plan_talent_search",
                    arguments=context,
                )

                result = await session.call_tool(
                    "search_talents",
                    arguments={
                        **context,
                        "title": "Architecte Cloud",
                        "contractTypes": ["FREELANCER"],
                        "page": 1,
                        "fields": [
                            "title",
                            "location",
                            "skills",
                            "availability",
                            "contractType",
                            "rates",
                            "collectiveUrl",
                        ],
                    },
                )

                if result.isError:
                    print("Erreur Collective :")
                else:
                    print("=== PROFILS TROUVÉS ===")

                for block in result.content:
                    if block.type == "text":
                        print(block.text)


#
#                tools = (await session.list_tools()).tools
#
#                for tool in tools:
#                    print("\nOutil :", tool.name)
#                    print("Description :", tool.description)
#                    print("Paramètres :", tool.inputSchema)


if __name__ == "__main__":
    asyncio.run(main())
