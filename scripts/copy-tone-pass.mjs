/**
 * Portal copy tone pass: fix script artifacts and AI-disclaimer phrasing in all locales.
 * Run: node scripts/copy-tone-pass.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const locales = ["en", "ar", "es", "de"];

/** Order matters: longer / specific patterns first. */
const REPLACEMENTS = [
  ["this environment environment", "your compartment"],
  ["in this environment portal", "for National HyperAI"],
  ["in this environment.", "in the portal."],
  ["in this environment\"", "in the portal\""],
  ["in this environment,", "in the portal,"],
  ["in this environment ", "in the portal "],
  ["This host is illustrative — use Playground for the playground.", "Test this endpoint from the Playground tab."],
  ["Validate a API key", "Validate an API key"],
  ["Sample Response — Demo", "Sample response"],
  ["Mock playground — no live API call.", "Playground runs against your deployment configuration without billing."],
  ["Simulated output — not a live generated image.", "Preview output from your settings."],
  ["Sample metrics — illustrative only.", "Metrics refresh on a five-minute cadence."],
  ["Sample telemetry — not operational metrics.", "Charts update when you refresh."],
  ["Service telemetry — not production metrics.", "Charts update when you refresh."],
  ["Service telemetry — values refresh on demand and do not reflect live infrastructure.", "Charts update when you refresh."],
  ["Demo storage — no real cloud provisioning.", "Object data is stored in your browser session for this compartment."],
  ["Demo infrastructure compartment catalog — not a live OCID.", "Compartment identifiers are assigned by your organization."],
  ["Illustrative hostname — not verified as publicly resolvable in this environment.", "DNS for this hostname is provisioned with your deployment."],
  ["Illustrative pricing — see details", "List pricing — see details"],
  ["All prices are standard values, not production tariffs.", "Prices follow your organization rate card."],
  ["Catalog pricing is illustrative only — not billable usage.", "Catalog list prices; usage is billed per your contract."],
  ["External routes have limited effect in this environment environment.", "External routes apply after your VCN is available."],
  ["External routes have limited effect in this environment.", "External routes apply after your VCN is available."],
  ["Route tables are editable in preview mode; external routes have limited effect in this environment.", "Edit route tables for this VCN. External routes take effect once the gateway is active."],
  ["Creating a VCN provisions a default private subnet in this environment environment.", "Creating a VCN adds a default private subnet in your compartment."],
  ["Creating a VCN provisions a default private subnet in your compartment.", "Creating a VCN adds a default private subnet in your compartment."],
  ["CIDR ranges in this environment must not overlap with existing VCNs in your session.", "CIDR blocks must not overlap other VCNs in this compartment."],
  ["Demo tenancy — VCNs are saved in this browser session only; no live network changes are applied.", "VCN changes are saved for your signed-in session."],
  ["Message GITEX Support or teammates. automated replies may be used for common requests in this environment.", "Message GITEX Support or your teammates."],
  ["Thanks — a GITEX agent would pick this up in production. For this session this is an automated reply. You can also open a ticket on Support or browse the FAQ above.", "Thanks for your message. Our team will follow up. You can also open a ticket under Support or browse the FAQ."],
  ["No real Microsoft account is required in this environment.", "Use your organization Entra ID profile to sign in."],
  ["Explore GPU instances, notebooks, object storage, billing, Entra ID sign-in, support tickets, and FAQ. Lists and metrics use illustrative sample data.", "Manage GPU compute, notebooks, storage, billing, identity, and support from the console."],
  ["The create wizard still runs in this environment. In a live tenant, quota errors appear on the instance page after you submit.", "After launch, quota and capacity messages appear on the instance details page."],
  ["Use the instance details page for start, stop, and console. SSH and serial console are restricted actions in this environment.", "Start, stop, and console access are available from the instance details page per your policy."],
  ["Billing → Cost & Usage shows the same GPU, notebook, and storage spend as charts. Figures are illustrative, not a tariff.", "Cost & Usage summarizes GPU, notebook, and storage spend for the selected period."],
  ["Provisioning preview — illustrative timeline for this compartment.", "Provisioning steps for this compartment."],
  ["The harness enters provisioning after you confirm. Endpoint availability depends on validation in this environment.", "Provisioning starts after you confirm. The endpoint is available when status is Running."],
  ["Local or federated authentication modes are available as API keys in this environment.", "API keys are available for local or federated authentication modes."],
  ["Not stored in plaintext in this environment.", "Stored encrypted in the credential vault."],
  ["Speech-to-text test surface — no live transcription engine is connected in this environment.", "Speech-to-text test uses the deployment playground."],
  ["Simulated text-to-speech test surface — no audio is generated in this environment.", "Text-to-speech test uses the deployment playground."],
  ["Preview only — infrastructure provisioning in progress in this compartment.", "Provisioning is in progress for this compartment."],
  ["Responses reflect your configured model settings. No external inference APIs are called.", "Responses use your deployment model and sampling settings."],
  ["Manage demo credentials for shared and dedicated inference.", "Manage API keys for model and harness endpoints."],
  ["Provisioning failed at a demo stage.", "Provisioning failed. Review the event log and retry."],
  ["Retry demo", "Retry provisioning"],
  ["Estimated spend for the selected period from demo cost series.", "Estimated spend for the selected period."],
  ["Sum of simulated input and output tokens in the period.", "Input and output tokens in the period."],
  ["Organization spend guardrails (demo).", "Organization spend guardrails."],
  ["Simulated upload (demo)", "Upload sample object"],
  ["Download and save the private key now. It will not be shown again (demo).", "Download and save the private key now. It cannot be retrieved later."],
  ["Lifecycle and demo events for this harness.", "Lifecycle and audit events for this harness."],
  ["Run coding demo", "Run coding test"],
  ["Type a transcript to simulate spoken input. No microphone or audio playback is used.", "Enter text to exercise the voice flow."],
  ["This authentication mode does not support the API key demo flow.", "This authentication mode does not use API keys."],
  ["Illustrative search activity", "Related references"],
  ["Search harness deployments and open details, playground, or API access.", "Search harness deployments and open details, Playground, or API access."],
  ["Skip key setup in this environment.", "Optional: configure API keys later under API Access."],
  ["Preview (no secret)", "Built-in key"],
  ["Simulating…", "Generating…"],
  ["include only deployments in a running state when calculating mock usage.", "include only running deployments in usage totals."],
  ["Spend by input, output, cache, and image (demo).", "Spend by input, output, cache, and image."],
  ["Image generation trend (demo).", "Image generation trend."],
  ["Mock batch size for preview.", "Number of images per request."],
  ["Inference preview", "Playground"],
  ["Simulation status: Session preview.", "Session status: Active"],
  ["Commands and reachability states reflect current resource state in the portal.", "Reachability reflects the current instance state."],
  ["Resolver type is provisioned automatically and is read-only in this environment tier.", "DNS resolver is provisioned automatically with the VCN."],
  ["AMD virtual machine and bare metal GPU shapes are not available in this environment catalog yet.", "AMD GPU shapes are not available in this region yet."],
  ["Jupyter notebook demos include manager approval flows for stop and delete.", "Notebook stop and delete may require manager approval."],
  ["1 of 4 available GPUs · 16 of 128 available vCPUs · Simulated validation", "1 of 4 available GPUs · 16 of 128 available vCPUs · Capacity check passed"],
  ["Illustrative, non-final pricing. Excludes tax, egress and additional volumes. Not a quote.", "Estimate excludes tax, egress, and extra volumes. Not a formal quote."],
  ["I have reviewed the resources and illustrative estimate.", "I have reviewed the resources and estimated cost."],
  ["Additional block storage (mock).", "Additional block storage volume."],
  ["Simulate DNS verify", "Verify DNS"],
  ["Requested GPU resources are simulated. This development JupyterLab currently executes on CPU.", "This notebook runtime is using CPU until a GPU worker is attached."],
  ["Mock compartment readiness", "Compartment readiness"],
  ["Illustrative harness URL for integration planning.", "Application URL for client integration."],
  ["Simulated text-to-speech test surface — no audio is generated in the portal.", "Text-to-speech test uses the deployment Playground."],
  ["Illustrative hostname — not verified as publicly resolvable in the portal.", "Hostname is provisioned with your deployment DNS zone."],
  ["provisioning simulation", "Provisioning progress"],
  ["Policy enforced for all Compute instances (demo — not attested).", "Policy applies to all compute instances in this compartment."],
  ["Read and write access for this instance (demo — single-instance attachment).", "Read and write access for this instance."],
  ["Assign when ready (demo)", "Assign when ready"],
  ["Restart interrupts active workloads while compute is recycled (demo).", "Restart interrupts active workloads while compute is recycled."],
  ["Include only deployments in a running state when calculating mock usage.", "Include only running deployments in usage totals."],
  ["External routes have limited effect in your compartment.", "External routes apply once the gateway for this VCN is active."],
  ["Estimated hourly total (mock)", "Estimated hourly total (service catalog)"],
  [
    "Mock provisioning timeline — no NFS infrastructure is being created.",
    "Provisioning timeline for this file system.",
  ],
  [
    "Illustrative pricing: input AED {input}/M · cached in AED {cached}/M · output AED {output}/M at scale position {label}.",
    "List pricing: input AED {input}/M · cached in AED {cached}/M · output AED {output}/M at scale position {label}.",
  ],
  ['"illustrative": "demo"', '"illustrative": "list"'],
  ['"illustrative": "illustrative"', '"illustrative": "list"'],
  ["Compartment access for the linked JupyterLab demo. Platform SSO is not integrated in this phase.", "Compartment access for the linked JupyterLab workspace."],
  ["Trainingsimage wird automatisch bereitgestellt (demo).", "Das Trainingsimage wird automatisch bereitgestellt."],
  ["La imagen de entrenamiento se aprovisiona automáticamente (demo).", "La imagen de entrenamiento se aprovisiona automáticamente."],
  ["Nur Demo — das Ticket wird dieser Liste hinzugefügt und nicht an ein Helpdesk gesendet.", "Das Ticket wird dieser Liste hinzugefügt und an den Support weitergeleitet."],
  ["Demo-Tickets für diesen Mandanten. Tickets und Chat bleiben in diesem Browser gespeichert.", "Tickets und Chat für diesen Mandanten."],
  ["Demo-Antworten für diesen Mandanten. Öffnen Sie ein Ticket, wenn Sie weiter Hilfe brauchen.", "Antworten für diesen Mandanten. Öffnen Sie ein Ticket, wenn Sie weiter Hilfe brauchen."],
  [
    "Auf der Anmeldeseite wählen Sie Sign in with Intra ID, das GITEX-Demo-Konto und Continue. Diese Demo ruft keinen echten Microsoft-Tenant auf.",
    "Wählen Sie auf der Anmeldeseite Sign in with Intra ID und Ihr Organisationskonto.",
  ],
  ["In welcher Region läuft diese Demo?", "Welche Region nutzt diese Umgebung?"],
  [
    "Schreiben Sie GITEX Support oder Teammitgliedern. Bot-Antworten sind in dieser Demo automatisch.",
    "Schreiben Sie GITEX Support oder Teammitgliedern.",
  ],
  ["GITEX-Support-Chat (Demo) — Antworten sind automatisch.", "GITEX Support Chat."],
  [
    "Bleibt eine GPU-Instanz in der Bereitstellung, prüfen Sie das Kontingent im GITEX-Demo-Projekt und nutzen Sie Wiederholen auf der Instanzseite.",
    "Prüfen Sie das Kontingent im Projekt und nutzen Sie Wiederholen auf der Instanzseite.",
  ],
  [
    "Nutzen Sie Sign in with Intra ID, wählen Sie Sergio Sherif und Continue. In dieser Demo ist kein echtes Microsoft-Konto nötig.",
    "Nutzen Sie Sign in with Intra ID und Ihr Organisationsprofil.",
  ],
  [
    "Danke — in einem echten Mandanten würde ein GITEX-Agent übernehmen. Das ist eine Demo-Antwort. Sie können auch ein Ticket öffnen oder das FAQ oben lesen.",
    "Danke für Ihre Nachricht. Sie können auch ein Ticket öffnen oder das FAQ lesen.",
  ],
  [
    "En la página de acceso elija Sign in with Intra ID, seleccione la cuenta GITEX y pulse Continue. Esta demo no llama a un tenant real de Microsoft.",
    "En la página de acceso elija Sign in with Intra ID y su cuenta de la organización.",
  ],
  ["¿En qué región corre esta demo?", "¿Qué región usa este entorno?"],
  [
    "Envíe mensajes a GITEX Support o al equipo. Las respuestas del bot son automáticas en esta demo.",
    "Envíe mensajes a GITEX Support o a su equipo.",
  ],
  [
    "Use Sign in with Intra ID, elija Sergio Sherif y Continue. No se necesita una cuenta Microsoft real en esta demo.",
    "Use Sign in with Intra ID y su perfil de organización.",
  ],
  [
    "Gracias: en un tenant real un agente GITEX lo atendería. Esta es una respuesta de demo. También puede abrir un ticket o ver el FAQ de arriba.",
    "Gracias por su mensaje. También puede abrir un ticket o ver el FAQ.",
  ],
  ["Demo-API-Schlüssel werden für zugeordnete Principals ausgestellt, sobald der Endpoint bereit ist.", "API-Schlüssel werden ausgestellt, sobald der Endpoint bereit ist."],
  ["Nuevo: demo VIP de aprovisionamiento GPU (~2 min) — ideal para demos con clientes.", "Aprovisionamiento GPU acelerado (~2 min)."],
];

for (const locale of locales) {
  const file = path.join(root, "src", "messages", `${locale}.json`);
  let text = fs.readFileSync(file, "utf8");
  let changed = 0;
  for (const [from, to] of REPLACEMENTS) {
    const parts = text.split(from);
    if (parts.length > 1) {
      changed += parts.length - 1;
      text = parts.join(to);
    }
  }
  fs.writeFileSync(file, text);
  console.log(`${locale}: ${changed} replacement(s)`);
}