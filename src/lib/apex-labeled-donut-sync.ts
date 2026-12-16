/** Match outer label fill to slice connector stroke (Apex demo style). */
export function syncApexPieExternalLabelColors(root: ParentNode | null | undefined) {
  if (!root) return;
  root.querySelectorAll(".apexcharts-pie-name-label-group").forEach((group) => {
    const connector = group.querySelector(".apexcharts-pie-label-connector");
    const label = group.querySelector(".apexcharts-pie-name-label");
    const stroke = connector?.getAttribute("stroke");
    if (!stroke || !label) return;
    label.setAttribute("fill", stroke);
    label.querySelectorAll("tspan").forEach((line) => {
      line.setAttribute("fill", stroke);
    });
  });
}