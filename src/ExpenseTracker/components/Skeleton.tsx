import { useEffect } from "react";
import { DimensionValue, LayoutChangeEvent, StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Animated, {
    Easing,
    cancelAnimation,
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from "react-native-reanimated";
import { useColors } from "../utilities/Colors";

type SkeletonProps = {
    width: DimensionValue,          // number or "50%"
    height: DimensionValue,
    borderRadius?: number,
    backgroundColor?: string,       // base colour of the block
    highlightColor?: string,        // colour of the moving wave
    duration?: number,              // ms for one wave to cross the block
    style?: StyleProp<ViewStyle>,
}

// A grey placeholder block with a light wave sweeping left to right, shown while data loads.
function Skeleton({
    width,
    height,
    borderRadius = 8,
    backgroundColor = "rgba(174, 170, 170, 0.53)",
    highlightColor = "rgba(80, 77, 77, 0.71)",
    duration = 1200,
    style,
}: SkeletonProps) {

    // 0 → 1 over `duration`, repeated forever. Drives the wave position.
    const progress = useSharedValue(0);
    // Real width in pixels, measured on layout (needed when width is a percentage).
    const layoutWidth = useSharedValue(0);

    useEffect(() => {
        progress.value = withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.ease) }), -1);
        return () => cancelAnimation(progress);
    }, [duration, progress]);

    const onLayout = (e: LayoutChangeEvent) => {
        layoutWidth.value = e.nativeEvent.layout.width;
    };

    // Move the wave from fully off the left edge to fully off the right edge.
    const waveStyle = useAnimatedStyle(() => ({
        transform: [{
            translateX: interpolate(progress.value, [0, 1], [-layoutWidth.value, layoutWidth.value]),
        }],
    }));

    return (
        <View
            onLayout={onLayout}
            accessibilityLabel="Loading"
            style={[styles.container, { width, height, borderRadius, backgroundColor }, style]}
        >
            <Animated.View style={[StyleSheet.absoluteFill, waveStyle]}>
                <LinearGradient
                    colors={["transparent", highlightColor]}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={StyleSheet.absoluteFill}
                />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { overflow: "hidden" },
});

export default Skeleton;
