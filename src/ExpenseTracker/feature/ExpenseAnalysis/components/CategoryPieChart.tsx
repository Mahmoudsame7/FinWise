import { useMemo, useState } from "react";
import { ActivityIndicator, GestureResponderEvent, Pressable, Text, TouchableOpacity, View } from "react-native";
import { Pie, PolarChart } from "victory-native";
import { useColors } from "../../../utilities/Colors";
import { useGlobalStyles } from "../../../utilities/GlobalStyles";
import { WINDOW_WIDTH } from "../../../utilities/Constants";
import { TransactionType } from "../../../types/Account";
import { useCategorySummary } from "../hooks/useCategorySummary";
import { isWaitingForNetwork } from "../../../utilities/QueryHelpers";

// Categories past this many are merged into one "Other" slice so the pie stays readable.
const MAX_SLICES = 6;
// Skia measures angles clockwise from 3 o'clock; -90 starts the first slice at 12 o'clock.
const START_ANGLE = -90;

type CategoryPieChartProps = {
  timespan: string;
};

function CategoryPieChart({ timespan }: CategoryPieChartProps) {
  const Colors = useColors();
  const GlobalStyles = useGlobalStyles();
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [selected, setSelected] = useState<number | null>(null);

  const { data, isLoading, isError, fetchStatus } = useCategorySummary(timespan, type);

  const slices = useMemo(() => {
    const categories = data?.categories ?? [];
    const top = categories.slice(0, MAX_SLICES);
    const rest = categories.slice(MAX_SLICES);
    const items = top.map((c) => ({ title: c.title, total: c.total, percentage: c.percentage }));
    if (rest.length) {
      items.push({
        title: 'Other',
        total: rest.reduce((sum, c) => sum + c.total, 0),
        percentage: Number(rest.reduce((sum, c) => sum + c.percentage, 0).toFixed(2)),
      });
    }
    return items.map((item, index) => ({
      ...item,
      color: Colors.PieSlices[index % Colors.PieSlices.length],
    }));
  }, [data, Colors]);

  // PolarChart only needs label / value / color; keep the rows to those keys for its generics.
  const chartData = useMemo(
    () => slices.map((s) => ({ label: s.title, value: s.total, color: s.color })),
    [slices],
  );

  const accent = type === TransactionType.EXPENSE ? Colors.OceanBlue : Colors.LightMainGreen;
  const radius = WINDOW_WIDTH * 0.28;
  const size = radius * 2;
  const innerRadius = radius * 0.62;
  const focusedSlice = selected !== null ? slices[selected] : undefined;

  const toggleSelected = (index: number) => setSelected(selected === index ? null : index);

  // Victory's Pie has no press handler, so work out which slice was tapped from the
  // touch's distance and angle relative to the centre of the canvas.
  const onPiePress = (e: GestureResponderEvent) => {
    const dx = e.nativeEvent.locationX - radius;
    const dy = e.nativeEvent.locationY - radius;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < innerRadius || distance > radius) {
      setSelected(null);
      return;
    }
    const angle = ((((Math.atan2(dy, dx) * 180) / Math.PI - START_ANGLE) % 360) + 360) % 360;
    const total = slices.reduce((sum, s) => sum + s.total, 0);
    let end = 0;
    for (let i = 0; i < slices.length; i++) {
      end += (slices[i].total / total) * 360;
      if (angle <= end) {
        toggleSelected(i);
        return;
      }
    }
  };

  const switchType = (next: TransactionType) => {
    if (next !== type) {
      setType(next);
      setSelected(null);
    }
  };

  return (
    <View style={{ marginHorizontal: 20, marginTop: 30 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ ...GlobalStyles.textSemiBold15 }}>By Category</Text>
        <View style={{ flexDirection: 'row', backgroundColor: Colors.LightGreen, borderRadius: 14, padding: 3 }}>
          {[TransactionType.EXPENSE, TransactionType.INCOME].map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => switchType(t)}
              style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 11, backgroundColor: type === t ? Colors.LightMainGreen : 'transparent' }}>
              <Text style={{ ...GlobalStyles.textRegular12, color: Colors.DarkGreenText }}>
                {t === TransactionType.EXPENSE ? 'Expense' : 'Income'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading && !data ? (
        <View style={{ height: size + 20, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={Colors.LightMainGreen} />
        </View>
      ) : isWaitingForNetwork({ data, fetchStatus }) ? (
        <Text style={{ ...GlobalStyles.textRegular15, textAlign: 'center', marginVertical: 30 }}>
          The category breakdown isn't available offline yet.
        </Text>
      ) : isError ? (
        <Text style={{ ...GlobalStyles.textRegular15, textAlign: 'center', marginVertical: 30 }}>
          Couldn't load categories.
        </Text>
      ) : slices.length === 0 ? (
        <Text style={{ ...GlobalStyles.textRegular15, textAlign: 'center', marginVertical: 30 }}>
          No {type} in this period.
        </Text>
      ) : (
        <>
          <View style={{ alignItems: 'center', marginTop: 20 }}>
            <Pressable onPress={onPiePress} style={{ width: size, height: size }}>
              <PolarChart data={chartData} labelKey="label" valueKey="value" colorKey="color">
                <Pie.Chart innerRadius={innerRadius} startAngle={START_ANGLE}>
                  {({ slice }) => {
                    const index = chartData.findIndex((d) => d.label === slice.label);
                    return (
                      <>
                        <Pie.Slice opacity={selected === null || selected === index ? 1 : 0.35} />
                        <Pie.SliceAngularInset
                          angularInset={{ angularStrokeWidth: 2, angularStrokeColor: Colors.HoneyDew }}
                        />
                      </>
                    );
                  }}
                </Pie.Chart>
              </PolarChart>
              {/* Centre label sits over the canvas; pointerEvents none so taps reach the Pressable. */}
              <View
                pointerEvents="none"
                style={{ position: 'absolute', top: 0, left: 0, width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ ...GlobalStyles.textRegular12 }} numberOfLines={1}>
                  {focusedSlice ? focusedSlice.title : type === TransactionType.EXPENSE ? 'Total Expense' : 'Total Income'}
                </Text>
                <Text style={{ ...GlobalStyles.textBold20, color: accent }}>
                  {focusedSlice ? `${focusedSlice.percentage}%` : `$${(data?.total ?? 0).toLocaleString()}`}
                </Text>
              </View>
            </Pressable>
          </View>

          <View style={{ marginTop: 20, gap: 10 }}>
            {slices.map((slice, index) => (
              <TouchableOpacity
                key={slice.title}
                onPress={() => toggleSelected(index)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 10, opacity: selected === null || selected === index ? 1 : 0.5 }}>
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: slice.color }} />
                <Text style={{ ...GlobalStyles.textMedium15, flex: 1 }} numberOfLines={1}>{slice.title}</Text>
                <Text style={{ ...GlobalStyles.textRegular15 }}>${slice.total.toLocaleString()}</Text>
                <Text style={{ ...GlobalStyles.textRegular12, width: 55, textAlign: 'right' }}>{slice.percentage}%</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

export default CategoryPieChart;
