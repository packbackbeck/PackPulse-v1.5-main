// ─── Type Definitions ────────────────────────────────────────────────────────

export interface Location {
  id: string;
  name: string;
  lat: number;
  lng: number;
  returnRate: number;
  avgReuseCycle: number;
  returnSessions: number;
  avgReturnTime: string;
  performance: "Excellent" | "Good" | "Needs Attention" | "Critical";
  borrowedThisWeek: number;
  borrowedChangePercent: number;
  loyaltyMembers: number;
  nonClaimedDeposits: number;
  co2Saved: number;
  rvmCollected: number;
}

export interface KPICard {
  title: string;
  value: string;
  description: string;
  trend: "up" | "down" | "neutral";
  trendValue: string;
  trendLabel: string;
}

export interface CostSaving {
  title: string;
  value: string;
  unit: string;
  description: string;
  trend: "up" | "down";
  trendValue: string;
}

export interface TimeSeriesPoint {
  date: string;
  value: number;
  target: number;
}

export interface CustomerSatisfactionRow {
  location: string;
  avgRating: number;
  totalResponses: number;
  responsesThisWeek: number;
  status: "Excellent" | "Good" | "Needs Attention" | "Critical";
}

export interface MapMarker {
  id: string;
  locationId: string;
  lat: number;
  lng: number;
  type: "borrow" | "return";
  location: string;
  count: number;
}

// ─── Mock Data ───────────────────────────────────────────────────────────────

export const locations: Location[] = [
  {
    id: "rai",
    name: "Amsterdam RAI",
    lat: 52.3400,
    lng: 4.8900,
    returnRate: 92,
    avgReuseCycle: 4.2,
    returnSessions: 342,
    avgReturnTime: "1.2 days",
    performance: "Excellent",
    borrowedThisWeek: 487,
    borrowedChangePercent: 12,
    loyaltyMembers: 312,
    nonClaimedDeposits: 87,
    co2Saved: 14.2,
    rvmCollected: 892,
  },
  {
    id: "jaarbeurs",
    name: "Jaarbeurs Utrecht",
    lat: 52.0894,
    lng: 5.1100,
    returnRate: 85,
    avgReuseCycle: 3.8,
    returnSessions: 278,
    avgReturnTime: "1.5 days",
    performance: "Good",
    borrowedThisWeek: 356,
    borrowedChangePercent: 5,
    loyaltyMembers: 245,
    nonClaimedDeposits: 62,
    co2Saved: 10.8,
    rvmCollected: 634,
  },
  {
    id: "ahoy",
    name: "Rotterdam Ahoy",
    lat: 51.8860,
    lng: 4.4870,
    returnRate: 78,
    avgReuseCycle: 3.1,
    returnSessions: 189,
    avgReturnTime: "2.1 days",
    performance: "Needs Attention",
    borrowedThisWeek: 234,
    borrowedChangePercent: -8,
    loyaltyMembers: 178,
    nonClaimedDeposits: 103,
    co2Saved: 7.5,
    rvmCollected: 412,
  },
  {
    id: "schiphol",
    name: "Schiphol Airport T2",
    lat: 52.3105,
    lng: 4.7683,
    returnRate: 88,
    avgReuseCycle: 3.5,
    returnSessions: 412,
    avgReturnTime: "1.8 days",
    performance: "Good",
    borrowedThisWeek: 523,
    borrowedChangePercent: 15,
    loyaltyMembers: 289,
    nonClaimedDeposits: 74,
    co2Saved: 12.1,
    rvmCollected: 1045,
  },
  {
    id: "westfield",
    name: "Westfield Mall of the Netherlands",
    lat: 52.0435,
    lng: 4.3688,
    returnRate: 71,
    avgReuseCycle: 2.8,
    returnSessions: 156,
    avgReturnTime: "2.4 days",
    performance: "Critical",
    borrowedThisWeek: 198,
    borrowedChangePercent: -12,
    loyaltyMembers: 134,
    nonClaimedDeposits: 118,
    co2Saved: 5.8,
    rvmCollected: 287,
  },
  // ─── Burger King NL Locations ───────────────────────────────────────────────
  {
    id: "bk-leidseplein",
    name: "Burger King Amsterdam Leidseplein",
    lat: 52.3636,
    lng: 4.8828,
    returnRate: 81,
    avgReuseCycle: 3.2,
    returnSessions: 210,
    avgReturnTime: "1.6 days",
    performance: "Good",
    borrowedThisWeek: 312,
    borrowedChangePercent: 9,
    loyaltyMembers: 198,
    nonClaimedDeposits: 56,
    co2Saved: 9.1,
    rvmCollected: 578,
  },
  {
    id: "bk-rotterdam",
    name: "Burger King Rotterdam Lijnbaan",
    lat: 51.9211,
    lng: 4.4764,
    returnRate: 76,
    avgReuseCycle: 2.9,
    returnSessions: 174,
    avgReturnTime: "2.0 days",
    performance: "Needs Attention",
    borrowedThisWeek: 245,
    borrowedChangePercent: -3,
    loyaltyMembers: 156,
    nonClaimedDeposits: 82,
    co2Saved: 7.2,
    rvmCollected: 389,
  },
  {
    id: "bk-utrecht",
    name: "Burger King Utrecht CS",
    lat: 52.0894,
    lng: 5.1101,
    returnRate: 84,
    avgReuseCycle: 3.4,
    returnSessions: 231,
    avgReturnTime: "1.4 days",
    performance: "Good",
    borrowedThisWeek: 289,
    borrowedChangePercent: 6,
    loyaltyMembers: 210,
    nonClaimedDeposits: 48,
    co2Saved: 8.4,
    rvmCollected: 523,
  },
  {
    id: "bk-denhaag",
    name: "Burger King Den Haag Centraal",
    lat: 52.0808,
    lng: 4.3240,
    returnRate: 79,
    avgReuseCycle: 3.0,
    returnSessions: 188,
    avgReturnTime: "1.9 days",
    performance: "Good",
    borrowedThisWeek: 267,
    borrowedChangePercent: 2,
    loyaltyMembers: 187,
    nonClaimedDeposits: 65,
    co2Saved: 7.8,
    rvmCollected: 467,
  },
  {
    id: "bk-eindhoven",
    name: "Burger King Eindhoven Station",
    lat: 51.4433,
    lng: 5.4811,
    returnRate: 73,
    avgReuseCycle: 2.7,
    returnSessions: 145,
    avgReturnTime: "2.2 days",
    performance: "Needs Attention",
    borrowedThisWeek: 198,
    borrowedChangePercent: -5,
    loyaltyMembers: 123,
    nonClaimedDeposits: 91,
    co2Saved: 5.4,
    rvmCollected: 312,
  },
  // ─── Royal Academy of Arts ────────────────────────────────────────────────
  {
    id: "royal-a",
    name: "Royal Academy of Arts Canteen A",
    lat: 52.0800,
    lng: 4.3120,
    returnRate: 91,
    avgReuseCycle: 5.2,
    returnSessions: 312,
    avgReturnTime: "0.8 days",
    performance: "Excellent",
    borrowedThisWeek: 342,
    borrowedChangePercent: 14,
    loyaltyMembers: 298,
    nonClaimedDeposits: 18,
    co2Saved: 14.6,
    rvmCollected: 890,
  },
  {
    id: "royal-b",
    name: "Royal Academy of Arts Canteen B",
    lat: 52.0795,
    lng: 4.3135,
    returnRate: 69,
    avgReuseCycle: 2.1,
    returnSessions: 124,
    avgReturnTime: "2.4 days",
    performance: "Needs Attention",
    borrowedThisWeek: 189,
    borrowedChangePercent: -6,
    loyaltyMembers: 112,
    nonClaimedDeposits: 87,
    co2Saved: 4.2,
    rvmCollected: 267,
  },
];

export const dashboardKPIs: KPICard[] = [
  {
    title: "Total Issued",
    value: "3,816",
    description: "Cups issued across all locations",
    trend: "up",
    trendValue: "+12%",
    trendLabel: "from last week",
  },
  {
    title: "Total Returns",
    value: "2,690",
    description: "Packages returned across all locations",
    trend: "up",
    trendValue: "+8%",
    trendLabel: "from last week",
  },
  {
    title: "Return Rate",
    value: "70.5%",
    description: "Overall return rate across locations",
    trend: "up",
    trendValue: "+2.1%",
    trendLabel: "from last week",
  },
  {
    title: "Average Reuse Cycle",
    value: "3.3",
    description: "Average times a package is reused",
    trend: "up",
    trendValue: "+0.3",
    trendLabel: "from last week",
  },
];

export const costSavings: CostSaving[] = [
  {
    title: "Cost Saved",
    value: "€ 1,336",
    unit: "EUR",
    description: "Packaging costs avoided",
    trend: "up",
    trendValue: "+€ 102 from last week",
  },
  {
    title: "Environmental Impact",
    value: "60.8 kg",
    unit: "kg",
    description: "Single-use packaging waste avoided",
    trend: "up",
    trendValue: "+8 kg from last week",
  },
];

export const issuedTimeSeries: TimeSeriesPoint[] = [
  { date: "Mon", value: 210, target: 250 },
  { date: "Tue", value: 285, target: 250 },
  { date: "Wed", value: 240, target: 250 },
  { date: "Thu", value: 310, target: 250 },
  { date: "Fri", value: 195, target: 250 },
  { date: "Sat", value: 268, target: 250 },
  { date: "Sun", value: 290, target: 250 },
];

export const customerSatisfactionData: CustomerSatisfactionRow[] = [
  {
    location: "Amsterdam RAI",
    avgRating: 4.7,
    totalResponses: 342,
    responsesThisWeek: 87,
    status: "Excellent",
  },
  {
    location: "Schiphol Airport T2",
    avgRating: 4.4,
    totalResponses: 289,
    responsesThisWeek: 72,
    status: "Good",
  },
  {
    location: "Jaarbeurs Utrecht",
    avgRating: 4.2,
    totalResponses: 256,
    responsesThisWeek: 65,
    status: "Good",
  },
  {
    location: "Rotterdam Ahoy",
    avgRating: 3.8,
    totalResponses: 198,
    responsesThisWeek: 54,
    status: "Needs Attention",
  },
  {
    location: "Westfield Mall of the Netherlands",
    avgRating: 3.5,
    totalResponses: 162,
    responsesThisWeek: 42,
    status: "Needs Attention",
  },
  // ─── Burger King NL ─────────────────────────────────────────────────────────
  {
    location: "Burger King Amsterdam Leidseplein",
    avgRating: 4.1,
    totalResponses: 187,
    responsesThisWeek: 48,
    status: "Good",
  },
  {
    location: "Burger King Rotterdam Lijnbaan",
    avgRating: 3.6,
    totalResponses: 143,
    responsesThisWeek: 35,
    status: "Needs Attention",
  },
  {
    location: "Burger King Utrecht CS",
    avgRating: 4.3,
    totalResponses: 201,
    responsesThisWeek: 52,
    status: "Good",
  },
  {
    location: "Burger King Den Haag Centraal",
    avgRating: 3.9,
    totalResponses: 165,
    responsesThisWeek: 41,
    status: "Good",
  },
  {
    location: "Burger King Eindhoven Station",
    avgRating: 3.4,
    totalResponses: 118,
    responsesThisWeek: 29,
    status: "Needs Attention",
  },
  // ─── Royal Academy of Arts ────────────────────────────────────────────────
  {
    location: "Royal Academy of Arts Canteen A",
    avgRating: 4.7,
    totalResponses: 298,
    responsesThisWeek: 72,
    status: "Excellent",
  },
  {
    location: "Royal Academy of Arts Canteen B",
    avgRating: 3.5,
    totalResponses: 134,
    responsesThisWeek: 28,
    status: "Needs Attention",
  },
];

export const mapMarkers: MapMarker[] = [
  { id: "m1", locationId: "rai", lat: 52.3410, lng: 4.8920, type: "return", location: "Amsterdam RAI - North Entrance", count: 45 },
  { id: "m2", locationId: "rai", lat: 52.3390, lng: 4.8880, type: "return", location: "Amsterdam RAI - South Entrance SmartBin", count: 78 },
  { id: "m3", locationId: "rai", lat: 52.3405, lng: 4.8910, type: "borrow", location: "Amsterdam RAI - Main Hall", count: 62 },
  { id: "m4", locationId: "jaarbeurs", lat: 52.0900, lng: 5.1120, type: "borrow", location: "Jaarbeurs Utrecht - Hall 1", count: 41 },
  { id: "m5", locationId: "jaarbeurs", lat: 52.0888, lng: 5.1090, type: "return", location: "Jaarbeurs Utrecht - Exit B", count: 35 },
  { id: "m6", locationId: "ahoy", lat: 51.8870, lng: 4.4880, type: "borrow", location: "Rotterdam Ahoy - Convention Centre", count: 33 },
  { id: "m7", locationId: "ahoy", lat: 51.8850, lng: 4.4860, type: "return", location: "Rotterdam Ahoy - Plaza SmartBin", count: 28 },
  { id: "m8", locationId: "schiphol", lat: 52.3115, lng: 4.7700, type: "borrow", location: "Schiphol Airport T2 - Departure Lounge", count: 56 },
  { id: "m9", locationId: "schiphol", lat: 52.3095, lng: 4.7665, type: "return", location: "Schiphol Airport T2 - Arrivals SmartBin", count: 49 },
  { id: "m10", locationId: "westfield", lat: 52.0445, lng: 4.3700, type: "borrow", location: "Westfield Mall - Food Court", count: 38 },
  { id: "m11", locationId: "westfield", lat: 52.0425, lng: 4.3675, type: "return", location: "Westfield Mall - Exit SmartBin", count: 22 },
  // ─── Burger King NL ─────────────────────────────────────────────────────────
  { id: "m12", locationId: "bk-leidseplein", lat: 52.3640, lng: 4.8835, type: "borrow", location: "BK Amsterdam Leidseplein - Counter", count: 42 },
  { id: "m13", locationId: "bk-leidseplein", lat: 52.3632, lng: 4.8820, type: "return", location: "BK Amsterdam Leidseplein - SmartBin", count: 34 },
  { id: "m14", locationId: "bk-rotterdam", lat: 51.9215, lng: 4.4770, type: "borrow", location: "BK Rotterdam Lijnbaan - Counter", count: 31 },
  { id: "m15", locationId: "bk-rotterdam", lat: 51.9207, lng: 4.4758, type: "return", location: "BK Rotterdam Lijnbaan - SmartBin", count: 24 },
  { id: "m16", locationId: "bk-utrecht", lat: 52.0898, lng: 5.1108, type: "borrow", location: "BK Utrecht CS - Counter", count: 38 },
  { id: "m17", locationId: "bk-utrecht", lat: 52.0890, lng: 5.1094, type: "return", location: "BK Utrecht CS - SmartBin", count: 32 },
  { id: "m18", locationId: "bk-denhaag", lat: 52.0812, lng: 4.3248, type: "borrow", location: "BK Den Haag Centraal - Counter", count: 35 },
  { id: "m19", locationId: "bk-denhaag", lat: 52.0804, lng: 4.3232, type: "return", location: "BK Den Haag Centraal - SmartBin", count: 27 },
  { id: "m20", locationId: "bk-eindhoven", lat: 51.4437, lng: 5.4818, type: "borrow", location: "BK Eindhoven Station - Counter", count: 26 },
  { id: "m21", locationId: "bk-eindhoven", lat: 51.4429, lng: 5.4804, type: "return", location: "BK Eindhoven Station - SmartBin", count: 19 },
  // ─── Royal Academy of Arts ────────────────────────────────────────────────
  { id: "m22", locationId: "royal-a", lat: 52.0803, lng: 4.3115, type: "borrow", location: "Royal Academy Canteen A - Counter", count: 49 },
  { id: "m23", locationId: "royal-a", lat: 52.0797, lng: 4.3128, type: "return", location: "Royal Academy Canteen A - SmartBin", count: 45 },
  { id: "m24", locationId: "royal-b", lat: 52.0798, lng: 4.3140, type: "borrow", location: "Royal Academy Canteen B - Counter", count: 27 },
  { id: "m25", locationId: "royal-b", lat: 52.0792, lng: 4.3130, type: "return", location: "Royal Academy Canteen B - SmartBin", count: 17 },
];

export const customerSatisfactionKPIs: KPICard[] = [
  {
    title: "Average Rating",
    value: "4.1",
    description: "Overall customer satisfaction",
    trend: "up",
    trendValue: "+0.2",
    trendLabel: "from last week",
  },
  {
    title: "Total Responses",
    value: "2,554",
    description: "Feedback responses collected",
    trend: "up",
    trendValue: "+89",
    trendLabel: "from last week",
  },
  {
    title: "Weekly Responses",
    value: "625",
    description: "Responses collected this week",
    trend: "up",
    trendValue: "+24",
    trendLabel: "from last week",
  },
  {
    title: "Top Location",
    value: "Amsterdam RAI",
    description: "Highest rated location (4.7★)",
    trend: "neutral",
    trendValue: "",
    trendLabel: "consistent",
  },
];

export const issuePageKPIs: KPICard[] = [
  {
    title: "Total Issued this Week",
    value: "3,816",
    description: "Total cups issued",
    trend: "up",
    trendValue: "+12%",
    trendLabel: "vs last week",
  },
  {
    title: "Avg Issued per Location",
    value: "318",
    description: "Average per location",
    trend: "up",
    trendValue: "+8%",
    trendLabel: "vs last week",
  },
  {
    title: "Best Location",
    value: "Schiphol T2",
    description: "523 issued",
    trend: "up",
    trendValue: "+15%",
    trendLabel: "vs last week",
  },
  {
    title: "Weakest Location",
    value: "Westfield Mall",
    description: "198 issued",
    trend: "down",
    trendValue: "-12%",
    trendLabel: "vs last week",
  },
];

export const issueAlertMessage =
  "Issue volume dropped 12% at Westfield Mall of the Netherlands this week. Consider running a promotional campaign to increase engagement.";

export const keyInsights = [
  "Amsterdam RAI consistently leads with a 92% return rate, driven by strategically placed SmartBins at both entrances.",
  "Loyalty program members are 40% more likely to return packages on time compared to non-members.",
  "Weekend issue volumes are 25% higher than weekday averages, suggesting opportunities for targeted staffing.",
];

// ─── Metrics Registry ─────────────────────────────────────────────────────────

export interface MetricDefinition {
  id: string;
  label: string;
  unit: string;
  description: string;
  compute: (locs: Location[]) => number;
  format: (v: number) => string;
  trend: "up" | "down" | "neutral";
  trendValue: string;
  trendLabel: string;
  timeSeries: TimeSeriesPoint[];
}

export const metricsRegistry: MetricDefinition[] = [
  {
    id: "total-borrows",
    label: "Total Issued",
    unit: "count",
    description: "Cups issued across locations",
    compute: (locs) => locs.reduce((s, l) => s + l.borrowedThisWeek, 0),
    format: (v) => v.toLocaleString(),
    trend: "up",
    trendValue: "+12%",
    trendLabel: "from last week",
    timeSeries: [
      { date: "Mon", value: 210, target: 250 },
      { date: "Tue", value: 285, target: 250 },
      { date: "Wed", value: 240, target: 250 },
      { date: "Thu", value: 310, target: 250 },
      { date: "Fri", value: 195, target: 250 },
      { date: "Sat", value: 268, target: 250 },
      { date: "Sun", value: 290, target: 250 },
    ],
  },
  {
    id: "total-returns",
    label: "Total Returns",
    unit: "count",
    description: "Packages returned across locations",
    compute: (locs) => locs.reduce((s, l) => s + l.returnSessions, 0),
    format: (v) => v.toLocaleString(),
    trend: "up",
    trendValue: "+8%",
    trendLabel: "from last week",
    timeSeries: [
      { date: "Mon", value: 180, target: 220 },
      { date: "Tue", value: 245, target: 220 },
      { date: "Wed", value: 210, target: 220 },
      { date: "Thu", value: 275, target: 220 },
      { date: "Fri", value: 168, target: 220 },
      { date: "Sat", value: 232, target: 220 },
      { date: "Sun", value: 263, target: 220 },
    ],
  },
  {
    id: "return-rate",
    label: "Return Rate",
    unit: "%",
    description: "Overall return rate across locations",
    compute: (locs) => { const issued = locs.reduce((s, l) => s + l.borrowedThisWeek, 0); const returned = locs.reduce((s, l) => s + l.returnSessions, 0); return issued ? (returned / issued) * 100 : 0; },
    format: (v) => `${v.toFixed(1)}%`,
    trend: "up",
    trendValue: "+2.1%",
    trendLabel: "from last week",
    timeSeries: [
      { date: "Mon", value: 84, target: 85 },
      { date: "Tue", value: 87, target: 85 },
      { date: "Wed", value: 86, target: 85 },
      { date: "Thu", value: 89, target: 85 },
      { date: "Fri", value: 83, target: 85 },
      { date: "Sat", value: 88, target: 85 },
      { date: "Sun", value: 90, target: 85 },
    ],
  },
  {
    id: "avg-reuse-cycle",
    label: "Avg Reuse Cycle",
    unit: "×",
    description: "Average times a package is reused",
    compute: (locs) => locs.length ? locs.reduce((s, l) => s + l.avgReuseCycle, 0) / locs.length : 0,
    format: (v) => v.toFixed(1),
    trend: "up",
    trendValue: "+0.3",
    trendLabel: "from last week",
    timeSeries: [
      { date: "Mon", value: 3.1, target: 3.5 },
      { date: "Tue", value: 3.4, target: 3.5 },
      { date: "Wed", value: 3.3, target: 3.5 },
      { date: "Thu", value: 3.6, target: 3.5 },
      { date: "Fri", value: 3.2, target: 3.5 },
      { date: "Sat", value: 3.5, target: 3.5 },
      { date: "Sun", value: 3.7, target: 3.5 },
    ],
  },
  {
    id: "loyalty-program",
    label: "Loyalty Program",
    unit: "members",
    description: "Active loyalty program members",
    compute: (locs) => locs.reduce((s, l) => s + l.loyaltyMembers, 0),
    format: (v) => v.toLocaleString(),
    trend: "up",
    trendValue: "+34",
    trendLabel: "new this week",
    timeSeries: [
      { date: "Mon", value: 1820, target: 2000 },
      { date: "Tue", value: 1835, target: 2000 },
      { date: "Wed", value: 1848, target: 2000 },
      { date: "Thu", value: 1862, target: 2000 },
      { date: "Fri", value: 1871, target: 2000 },
      { date: "Sat", value: 1890, target: 2000 },
      { date: "Sun", value: 1904, target: 2000 },
    ],
  },
  {
    id: "non-claimed-deposits",
    label: "Non-claimed Deposits",
    unit: "€",
    description: "Unclaimed deposit revenue",
    compute: (locs) => locs.reduce((s, l) => s + l.nonClaimedDeposits, 0),
    format: (v) => `€ ${v.toLocaleString()}`,
    trend: "down",
    trendValue: "-12%",
    trendLabel: "from last week",
    timeSeries: [
      { date: "Mon", value: 124, target: 100 },
      { date: "Tue", value: 118, target: 100 },
      { date: "Wed", value: 132, target: 100 },
      { date: "Thu", value: 108, target: 100 },
      { date: "Fri", value: 141, target: 100 },
      { date: "Sat", value: 95, target: 100 },
      { date: "Sun", value: 112, target: 100 },
    ],
  },
  {
    id: "co2-emissions",
    label: "CO₂ Emissions Saved",
    unit: "kg",
    description: "Carbon emissions avoided",
    compute: (locs) => locs.reduce((s, l) => s + l.co2Saved, 0),
    format: (v) => `${v.toFixed(1)} kg`,
    trend: "up",
    trendValue: "+8.2 kg",
    trendLabel: "from last week",
    timeSeries: [
      { date: "Mon", value: 12.4, target: 15 },
      { date: "Tue", value: 14.8, target: 15 },
      { date: "Wed", value: 13.2, target: 15 },
      { date: "Thu", value: 16.1, target: 15 },
      { date: "Fri", value: 11.8, target: 15 },
      { date: "Sat", value: 15.4, target: 15 },
      { date: "Sun", value: 14.2, target: 15 },
    ],
  },
  {
    id: "cost-saved",
    label: "Cost Saved",
    unit: "€",
    description: "Packaging costs avoided",
    compute: (locs) => locs.reduce((s, l) => s + l.borrowedThisWeek * 0.35, 0),
    format: (v) => `€ ${Math.round(v).toLocaleString()}`,
    trend: "up",
    trendValue: "+€ 102",
    trendLabel: "from last week",
    timeSeries: [
      { date: "Mon", value: 156, target: 180 },
      { date: "Tue", value: 198, target: 180 },
      { date: "Wed", value: 172, target: 180 },
      { date: "Thu", value: 215, target: 180 },
      { date: "Fri", value: 148, target: 180 },
      { date: "Sat", value: 192, target: 180 },
      { date: "Sun", value: 201, target: 180 },
    ],
  },
  {
    id: "env-impact",
    label: "Environmental Impact",
    unit: "kg",
    description: "Single-use packaging waste avoided",
    compute: (locs) => locs.reduce((s, l) => s + l.co2Saved * 0.58, 0),
    format: (v) => `${v.toFixed(1)} kg`,
    trend: "up",
    trendValue: "+8 kg",
    trendLabel: "from last week",
    timeSeries: [
      { date: "Mon", value: 6.2, target: 8 },
      { date: "Tue", value: 7.8, target: 8 },
      { date: "Wed", value: 7.1, target: 8 },
      { date: "Thu", value: 8.5, target: 8 },
      { date: "Fri", value: 5.9, target: 8 },
      { date: "Sat", value: 8.1, target: 8 },
      { date: "Sun", value: 7.4, target: 8 },
    ],
  },
  {
    id: "rvm",
    label: "RVM",
    unit: "count",
    description: "Bottles & cans collected via RVM",
    compute: (locs) => locs.reduce((s, l) => s + l.rvmCollected, 0),
    format: (v) => v.toLocaleString(),
    trend: "up",
    trendValue: "+18%",
    trendLabel: "from last week",
    timeSeries: [
      { date: "Mon", value: 520, target: 600 },
      { date: "Tue", value: 680, target: 600 },
      { date: "Wed", value: 590, target: 600 },
      { date: "Thu", value: 740, target: 600 },
      { date: "Fri", value: 510, target: 600 },
      { date: "Sat", value: 650, target: 600 },
      { date: "Sun", value: 700, target: 600 },
    ],
  },
];
