<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## FitFlow architecture
- Keep the imported eight-screen TanStack Start web experience and shared workout engine; this preserves the source flow.
- Store account-owned preferences and workout history in Lovable Cloud with owner-only access; imported user linking must be server-controlled and verified by email before ownership transfer.
- Keep exercise media as Lovable asset pointers and retain the source’s static fallback for missing animations.

- Keep the weekly schedule generator deterministic per saved preferences and local calendar week; this preserves scheduled times across reloads without storing progress on the device.
- Resolve immutable media pointers through the shared media URL helper using a public media origin; external deployments cannot serve Lovable-relative asset URLs.
- Workout audience tags describe preference groups, never medical safety or gender capability; apply them with environment eligibility on every selection and session-generation path.
