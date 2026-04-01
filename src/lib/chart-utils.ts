/**
 * Shared chart data generation utility.
 *
 * Builds time-series chart data that is **proportional to the actual KPI value**
 * displayed on the KPI card. This ensures the chart always makes visual sense
 * relative to the computed KPI.
 *
 * - COUNT metrics (Total Issued, Returns, etc.): daily chart values SUM to actualKPI.
 * - RATE metrics (Return Rate, Avg Reuse Cycle): daily values AVERAGE to actualKPI.
 */

export interface ChartPoint {
    date: string;
    value: number;
    target: number;
}

/**
 * Deterministic noise function using sin/cos for natural-looking variation.
 * Returns a value in approximately [-0.25, +0.25].
 */
function noise(i: number, seed: number = 0): number {
    return (
        Math.sin((i + seed) * 3.7) * 0.12 +
        Math.cos((i + seed) * 2.3) * 0.10 +
        Math.sin((i + seed) * 5.1) * 0.05
    );
}

/**
 * Build chart data for any metric & period.
 *
 * @param actualKPI   The value displayed on the KPI card (already multiplied if needed)
 * @param baseShape   7 numbers representing relative daily proportions (Mon–Sun)
 * @param period      "Today" | "Last 7 Days" | "Last 14 Days" | "Last 30 Days"
 * @param isRate      true if the metric is a rate/average (e.g. Return Rate, Avg Reuse)
 * @param target      target value for the reference line
 */
export function buildChartData(
    actualKPI: number,
    baseShape: number[],
    period: string,
    isRate: boolean,
    target: number
): ChartPoint[] {
    // ── Today: 6 hourly points ──────────────────────────────────────────
    if (period === "Today") {
        const hours = ["6am", "9am", "12pm", "3pm", "6pm", "9pm"];

        if (isRate) {
            // Fluctuate around the actual rate with small noise
            return hours.map((h, i) => ({
                date: h,
                value: +((actualKPI + noise(i, 42) * 4).toFixed(2)),
                target,
            }));
        }

        // Count: cumulative build-up across the day
        const fractions = [0.06, 0.17, 0.35, 0.58, 0.82, 1.0];
        return hours.map((h, i) => ({
            date: h,
            value: Math.round(actualKPI * fractions[i]),
            target: Math.round(target),
        }));
    }

    // ── Last 7 Days: 7 daily points, using baseShape proportions ────────
    if (period === "Last 7 Days") {
        const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        return distributeAcrossPoints(actualKPI, baseShape, days, isRate, target);
    }

    // ── Last 14 Days: 7 bi-day buckets to avoid crowding ─────────────────
    if (period === "Last 14 Days") {
        const biDayLabels = [
            "Day 1–2", "Day 3–4", "Day 5–6", "Day 7–8",
            "Day 9–10", "Day 11–12", "Day 13–14",
        ];
        // Aggregate pairs of days from the base shape + noise
        const biDayShape = biDayLabels.map((_, i) => {
            const d1 = baseShape[(i * 2) % 7] * (1 + noise(i * 2, 17));
            const d2 = baseShape[(i * 2 + 1) % 7] * (1 + noise(i * 2 + 1, 17));
            return isRate ? (d1 + d2) / 2 : d1 + d2;
        });
        return distributeAcrossPoints(actualKPI, biDayShape, biDayLabels, isRate, target);
    }

    // ── Last 30 Days: 4 weekly aggregates ───────────────────────────────
    if (period === "Last 30 Days") {
        const weeks = ["Week 1", "Week 2", "Week 3", "Week 4"];
        // Create 4 weekly shape values from sums of base days + noise
        const weeklyShape = weeks.map((_, i) => {
            // Combine different days for each week to create variation
            let weekSum = 0;
            for (let d = 0; d < 7; d++) {
                weekSum += baseShape[d] * (1 + noise(i * 7 + d, 31));
            }
            return weekSum;
        });
        return distributeAcrossPoints(actualKPI, weeklyShape, weeks, isRate, target);
    }

    // Fallback: use 7-day shape
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return distributeAcrossPoints(actualKPI, baseShape, days, isRate, target);
}

/**
 * Distribute actualKPI across N points using shape proportions.
 *
 * COUNT: output values SUM to actualKPI.
 * RATE:  output values AVERAGE to actualKPI.
 */
function distributeAcrossPoints(
    actualKPI: number,
    shape: number[],
    labels: string[],
    isRate: boolean,
    target: number
): ChartPoint[] {
    const n = labels.length;

    if (isRate) {
        // Shift all points so their average = actualKPI
        const mean = shape.reduce((s, v) => s + v, 0) / shape.length;
        const shift = actualKPI - mean;
        return labels.map((label, i) => ({
            date: label,
            value: +((shape[i] + shift).toFixed(2)),
            target,
        }));
    }

    // Count: scale proportionally so sum = actualKPI
    const shapeTotal = shape.reduce((s, v) => s + v, 0);
    if (shapeTotal === 0) {
        // Uniform distribution if shape is all zeros
        const perPoint = Math.round(actualKPI / n);
        return labels.map((label) => ({
            date: label,
            value: perPoint,
            target: Math.round(target),
        }));
    }

    const factor = actualKPI / shapeTotal;
    return labels.map((label, i) => ({
        date: label,
        value: Math.round(shape[i] * factor),
        target: Math.round(target),
    }));
}

/**
 * Extract 7-number shape array from a metricsRegistry timeSeries.
 * Used by the dashboard chart to get proportions from base data.
 */
export function extractBaseShape(
    timeSeries: { date: string; value: number; target: number }[]
): number[] {
    return timeSeries.map((p) => p.value);
}
