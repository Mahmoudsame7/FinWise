import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { useGlobalStyles } from "../utilities/GlobalStyles";
import { useColors } from "../utilities/Colors";
import DateInput from "./DateInput";
import CategoriesDropdown from "./CategoriesDropdown";
import { Eye, EyeSlash } from "iconsax-react-nativejs";

type FormFieldProps = {
    containerStyle?: object;
    dropdownData?: any[];
    dropdownPlaceholder?: string;
    dropdownValueKey?: string;

    fieldType: string;
    title?: string;

    value: any;
    onChange: (val: any) => void;

    valueVisible?: boolean;
    setValueVisible?: (val: boolean) => void;

    error?: string;
};

function FormField({
    value,
    onChange,
    title,
    fieldType,
    containerStyle,
    dropdownData,
    valueVisible,
    setValueVisible,
    dropdownPlaceholder = "Select Category",
    dropdownValueKey = "name",
    error,
}: FormFieldProps) {
    const Colors = useColors();
    const GlobalStyles = useGlobalStyles();

    const inputContainerStyle = {
        height: 41,
        borderRadius: 15,
        backgroundColor: Colors.LightGreen,
        flexDirection: "row" as const,
        justifyContent: "space-between" as const,
        paddingHorizontal: 20,
        alignItems: "center" as const,
    };

    const renderField = () => {
        switch (fieldType) {
            case "Date":
                return (
                    <DateInput
                        date={value}
                        setDate={onChange}
                    />
                );

            case "Dropdown":
                return (
                    <CategoriesDropdown
                        dropdownValueKey={dropdownValueKey}
                        placeholder={dropdownPlaceholder}
                        dropdownContainerStyle={containerStyle}
                        dropdownData={dropdownData}
                        selectedCategory={value}
                        setSelectedCategory={onChange}
                    />
                );

            case "NumberInput":
                return (
                    <View style={inputContainerStyle}>
                        <TextInput
                            style={{
                                width: "100%",
                                height: "100%",
                                ...GlobalStyles.textMedium13,
                                color: Colors.DarkGreenBar,
                            }}
                            value={value == null || value == 0 ? "" : String(value)}
                            onChangeText={onChange}
                            keyboardType="decimal-pad"
                        />
                    </View>
                );

            case "TextInput":
                return (
                    <View style={inputContainerStyle}>
                        <TextInput
                            style={{
                                width: "100%",
                                height: "100%",
                                ...GlobalStyles.textMedium13,
                                color: Colors.DarkGreenBar,
                            }}
                            value={value ?? ""}
                            onChangeText={onChange}
                            autoCapitalize="none"
                        />
                    </View>
                );

            case "Password":
                return (
                    <View style={inputContainerStyle}>
                        <TextInput
                            style={{
                                width: "90%",
                                height: "100%",
                                ...GlobalStyles.textMedium13,
                                color: !valueVisible
                                    ? "gray"
                                    : Colors.DarkGreenBar,
                                fontSize: 20,
                            }}
                            value={value ?? ""}
                            onChangeText={onChange}
                            secureTextEntry={!valueVisible}
                            autoCapitalize="none"
                        />

                        <TouchableOpacity
                            onPress={() => setValueVisible?.(!valueVisible)}
                        >
                            {!valueVisible ? (
                                <EyeSlash size={20} color="black" />
                            ) : (
                                <Eye size={20} color="black" />
                            )}
                        </TouchableOpacity>
                    </View>
                );

            case "TextArea":
                return (
                    <View
                        style={{
                            flex: 1,
                            borderRadius: 15,
                            backgroundColor: Colors.LightGreen,
                            flexDirection: "row",
                            paddingHorizontal: 20,
                            paddingVertical: 10,
                        }}
                    >
                        <TextInput
                            style={{
                                width: "100%",
                                ...GlobalStyles.textMedium13,
                                color: Colors.DarkGreenBar,
                            }}
                            value={value ?? ""}
                            multiline
                            onChangeText={onChange}
                        />
                    </View>
                );

            default:
                return null;
        }
    };

    return (
        <View style={[{ gap: 10 }, containerStyle]}>
            {title && (
                <Text style={{ ...GlobalStyles.textMedium15 }}>
                    {title}
                </Text>
            )}

            {renderField()}

            {!!error && (
                <Text style={{ ...GlobalStyles.textRegular12, color: "red",  }}>
                    {error}
                </Text>
            )}
        </View>
    );
}

export default FormField;