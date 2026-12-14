import { useEffect, useMemo, useRef, useState } from "react";
import { GestureResponderEvent, LayoutChangeEvent, Pressable, ScrollView, Text, View } from "react-native";
import { DashPathEffect, useFont } from "react-native-skia";
import { BarGroup, CartesianChart, ChartBounds } from "victory-native";
import { useColors } from "../../../utilities/Colors";
import { WINDOW_HEIGHT } from "../../../utilities/Constants";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import { ChartRow, formatCompact, niceYScale, shortenLabel, toChartData } from "../utils/toChartData";

type IncomeExpenseBarChartProps = {
    // Raw response from useTransactionsSummary.
    summary?: any[],
    // Called with the pressed bar group's raw summary item (and its index in summary).
    onBarPress?: (item: any, index: number) => void,
}

const ANIMATION = { type: "timing", duration: 500 } as const;
const FONT_SIZE = 10;
const LABEL_GAP = 12;        // minimum space between two x labels, in px
const MIN_SLOT_WIDTH = 36;   // minimum width given to each bar group, in px
const Y_LABEL_WIDTH = 32;    // fixed column on the left for the y-axis numbers
const CHART_HEIGHT = WINDOW_HEIGHT * 0.22;

// Income (green) and expense (blue) bars side by side for each day / week / month / year.
// Drawn with Skia and animated on the UI thread, so it stays smooth while JS is busy.
//
// Layout: [ fixed y-axis numbers | horizontally scrollable chart ]. The chart is as wide as the
// card when all labels fit, and wider (scrollable) when they don't.
function IncomeExpenseBarChart({ summary, onBarPress }: IncomeExpenseBarChartProps) {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();

    console.log('chart rendered')
    
    // Skia draws its own text, so it needs the font file (null until loaded; labels appear once ready).
    const font = useFont(require("../../../assets/fonts/Poppins-Regular.ttf"), FONT_SIZE);

    const data = useMemo(() => toChartData(summary), [summary]);

    // Fixed, round y-axis for the real data. It stays the same while the bars grow,
    // so only the bars move, not the axis.
    const yScale = useMemo(
        () => niceYScale(Math.max(0, ...data.map((row) => Math.max(row.income, row.expense)))),
        [data],
    );

    // ---- Sizes --------------------------------------------------------------------------------

    // Width available next to the y-axis column (measured).
    const [viewportWidth, setViewportWidth] = useState(0);
    // Plot area inside the chart (measured by Victory): used for the y labels and edge padding.
    const [bounds, setBounds] = useState<ChartBounds | null>(null);

    console.log('bounds',bounds)
    // Each bar group gets a "slot" wide enough for its label. If all slots don't fit in the
    // viewport, the chart becomes wider than the viewport and scrolls.
    const slotWidth = useMemo(() => {
        const widestLabel = font
            ? Math.max(0, ...data.map((row) => font.getTextWidth(shortenLabel(row.label))))
            : 0;
        return Math.max(MIN_SLOT_WIDTH, widestLabel + LABEL_GAP);
    }, [font, data]);
    const chartWidth = Math.max(viewportWidth, slotWidth * data.length);

    // Padding each side by half a slot puts every group (and its label) in the middle of its
    // slot, so labels sit exactly under their bars and the edge groups don't hang off the chart.
    const plotWidth = bounds ? bounds.right - bounds.left : 0;
    const edgePadding = data.length > 0 ? plotWidth / data.length / 2 : 0;

    // ---- Grow animation -----------------------------------------------------------------------

    // Victory can only morph bars smoothly when the old and new data have the same number of bars
    // (7 days → 4 weeks can't morph, it snaps). So on a period switch the new bars first appear
    // flat, then grow to their real height. A data refresh within the same period just morphs.
    //
    // "Flat" is a tiny value instead of 0: a 0-height bar is drawn as a plain rectangle, which
    // can't morph into a rounded one. Real zeros get the same tiny value for the same reason.
    const tiny = yScale.max * 0.001;
    const flatten = (rows: ChartRow[]) => rows.map((row) => ({ ...row, income: tiny, expense: tiny }));
    const withMinHeight = (rows: ChartRow[]) => rows.map((row) => ({
        ...row,
        income: Math.max(row.income, tiny),
        expense: Math.max(row.expense, tiny),
    }));


    

    const [shownData, setShownData] = useState<ChartRow[]>(() => flatten(data));

    // Victory only creates the bars after measuring, and it doesn't animate the first path a bar
    // is drawn with. So until then keep the bars flat; growing them earlier would make them
    // appear at full height with no animation on the first load.
    const isMeasured = plotWidth > 0;

    const scrollRef = useRef<ScrollView>(null);

    useEffect(() => {
        console.log('effect called')
        if (!isMeasured) {
            setShownData(flatten(data));
            return;
        }
        const samePeriod = shownData.length === data.length
            && shownData.every((row, i) => row.label === data[i].label);
        if (samePeriod) {
            setShownData(withMinHeight(data));
            return;
        }
        // New period: back to the start, show flat bars, then grow them on the next frame.
        scrollRef.current?.scrollTo({ x: 0, animated: false });
        setShownData(flatten(data));
        const frame = requestAnimationFrame(() => setShownData(withMinHeight(data)));
        return () => cancelAnimationFrame(frame);
        // Only react to new data or the first measurement; shownData is read to compare, not as a trigger.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data, isMeasured]);

    // ---- Render -------------------------------------------------------------------------------

    // The card behind the chart is LightGreen in both themes, so dark text works in both.
    const labelColor = Colors.DarkGreenText;
    const gridColor = `${Colors.DarkGreenText}33`; // 20% opacity

    const onViewportLayout = (e: LayoutChangeEvent) => setViewportWidth(e.nativeEvent.layout.width);

    // Every group sits in the middle of an equal-width slot (see edgePadding), so the pressed
    // group is the slot under the finger. locationX is measured inside the full chart width,
    // so it stays correct when the chart is scrolled. A horizontal drag scrolls instead of pressing.
    const onChartPress = (e: GestureResponderEvent) => {
        if (!onBarPress || !bounds || !summary || data.length === 0) {
            return;
        }
        const slot = plotWidth / data.length;
        const index = Math.floor((e.nativeEvent.locationX - bounds.left) / slot);
        if (index >= 0 && index < data.length) {
            onBarPress(summary[index], index);
        }
    };

    return (
        <View style={{ height: CHART_HEIGHT, flexDirection: "row" }}>
            {/* Y-axis numbers, outside the scroll view so they stay visible while scrolling */}
            <View style={{ width: Y_LABEL_WIDTH }}>
                {bounds && yScale.ticks.map((tick) => {
                    const y = bounds.top + (1 - tick / yScale.max) * (bounds.bottom - bounds.top);
                    return (
                        <Text
                            key={tick}
                            style={{
                                ...GlobalStyles.textRegular12,
                                fontSize: FONT_SIZE,
                                lineHeight: 14,
                                color: labelColor,
                                position: "absolute",
                                top: y - 7,          // centre the text on the grid line
                                right: 4,
                            }}
                        >
                            {formatCompact(tick)}
                        </Text>
                    );
                })}
            </View>

            <View style={{ flex: 1 }} onLayout={onViewportLayout}>
                {viewportWidth > 0 && (
                    <ScrollView
                        ref={scrollRef}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        bounces={false}
                        scrollEnabled={chartWidth > viewportWidth}
                    >
                        <Pressable
                            style={{ width: chartWidth, height: CHART_HEIGHT }}
                            onPress={onChartPress}
                            disabled={!onBarPress}
                        >
                            <CartesianChart
                                data={shownData}
                                xKey="label"
                                yKeys={["income", "expense"]}
                                domain={{ y: [0, yScale.max] }}
                                domainPadding={{ left: edgePadding, right: edgePadding }}
                                onChartBoundsChange={setBounds}
                                xAxis={{
                                    font,
                                    labelColor,
                                    tickCount: shownData.length,   // a label under every group
                                    formatXLabel: (label) => shortenLabel(String(label)),
                                    lineWidth: 0,                  // no vertical grid lines
                                }}
                                yAxis={[{
                                    // No font: the numbers are drawn in the fixed column instead.
                                    // This axis only draws the dashed grid lines.
                                    tickValues: yScale.ticks,
                                    tickCount: yScale.ticks.length,
                                    lineColor: gridColor,
                                    linePathEffect: <DashPathEffect intervals={[4, 4]} />,
                                }]}
                                frame={{ lineWidth: { bottom: 1, top: 0, left: 0, right: 0 }, lineColor: gridColor }}
                            >
                                {({ points, chartBounds }) => (
                                    <BarGroup
                                        chartBounds={chartBounds}
                                        betweenGroupPadding={0.4}
                                        withinGroupPadding={0.15}
                                        roundedCorners={{ topLeft: 4, topRight: 4 }}
                                    >
                                        <BarGroup.Bar points={points.income} color={Colors.LightMainGreen} animate={ANIMATION} />
                                        <BarGroup.Bar points={points.expense} color={Colors.OceanBlue} animate={ANIMATION} />
                                    </BarGroup>
                                )}
                            </CartesianChart>
                        </Pressable>
                    </ScrollView>
                )}
            </View>
        </View>
    );
}

export default IncomeExpenseBarChart;
