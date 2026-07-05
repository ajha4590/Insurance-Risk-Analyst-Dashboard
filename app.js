const weeklyClaims = [420, 498, 560, 635, 710, 769, 694];
const riskSegments = [
  { label: "Low", value: 58, color: "#16a163" },
  { label: "Medium", value: 29, color: "#c78310" },
  { label: "High", value: 13, color: "#d13f3f" },
];

const exceptionRows = [
  ["CLM-24091", "Health", "Hospital bill mismatch", "$18,420", "high", "6h"],
  ["CLM-24108", "Motor", "Duplicate repair invoice", "$7,860", "medium", "11h"],
  ["CLM-24119", "Property", "Coverage limit breach", "$42,300", "high", "3h"],
  ["CLM-24133", "Travel", "Missing proof document", "$2,140", "low", "22h"],
  ["CLM-24147", "Motor", "Fraud score uplift", "$11,750", "medium", "9h"],
];

const filters = document.querySelectorAll("select");
filters.forEach((filter) => filter.addEventListener("change", updateKpis));

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function updateKpis() {
  const region = document.querySelector("#regionFilter").value;
  const product = document.querySelector("#productFilter").value;
  const risk = document.querySelector("#riskFilter").value;
  const modifier = [region, product, risk].filter((item) => item !== "all").length;
  const settled = 4286 - modifier * 428;
  const automation = 74.8 - modifier * 3.6;
  const cycle = 2.7 + modifier * 0.4;
  const leakage = 1.9 + modifier * 0.3;

  document.querySelector("#claimsSettled").textContent = formatNumber(settled);
  document.querySelector("#automationRate").textContent = `${automation.toFixed(1)}%`;
  document.querySelector("#cycleTime").textContent = `${cycle.toFixed(1)}d`;
  document.querySelector("#leakageRate").textContent = `${leakage.toFixed(1)}%`;
}

function drawLineChart() {
  const canvas = document.querySelector("#settlementChart");
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const padding = 42;
  const max = Math.max(...weeklyClaims) + 80;
  const stepX = (width - padding * 2) / (weeklyClaims.length - 1);

  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = "#dde3ea";
  ctx.lineWidth = 1;
  ctx.font = "13px Inter";
  ctx.fillStyle = "#667085";

  for (let i = 0; i < 4; i += 1) {
    const y = padding + i * ((height - padding * 2) / 3);
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();
  }

  const points = weeklyClaims.map((value, index) => ({
    x: padding + index * stepX,
    y: height - padding - (value / max) * (height - padding * 2),
  }));

  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.strokeStyle = "#246bfe";
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.stroke();

  const gradient = ctx.createLinearGradient(0, padding, 0, height - padding);
  gradient.addColorStop(0, "rgba(36, 107, 254, 0.22)");
  gradient.addColorStop(1, "rgba(36, 107, 254, 0)");
  ctx.lineTo(width - padding, height - padding);
  ctx.lineTo(padding, height - padding);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  points.forEach((point, index) => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = index === points.length - 1 ? "#00a6a6" : "#246bfe";
    ctx.stroke();
    ctx.fillStyle = "#667085";
    ctx.fillText(`W${index + 1}`, point.x - 10, height - 14);
  });
}

function drawDonutChart() {
  const canvas = document.querySelector("#riskChart");
  const ctx = canvas.getContext("2d");
  const center = canvas.width / 2;
  const radius = 100;
  let start = -Math.PI / 2;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  riskSegments.forEach((segment) => {
    const slice = (segment.value / 100) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(center, center, radius, start, start + slice);
    ctx.lineWidth = 28;
    ctx.strokeStyle = segment.color;
    ctx.lineCap = "round";
    ctx.stroke();
    start += slice;
  });
}

function renderQueue() {
  const table = document.querySelector("#queueRows");
  table.innerHTML = exceptionRows
    .map(
      ([id, product, reason, value, risk, sla]) => `
        <tr>
          <td><strong>${id}</strong></td>
          <td>${product}</td>
          <td>${reason}</td>
          <td>${value}</td>
          <td><span class="risk-tag ${risk}">${risk}</span></td>
          <td>${sla}</td>
        </tr>
      `,
    )
    .join("");
}

drawLineChart();
drawDonutChart();
renderQueue();
