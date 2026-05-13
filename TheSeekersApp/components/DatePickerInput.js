import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";
import DateTimePicker from "@react-native-community/datetimepicker";
import AppInput from "./AppInput";

const DatePickerInput = ({
  date,
  dateBirth,
  showDatePicker,
  setShowDatePicker,
  onChangeDate,
  isDateFocused,
  setIsDateFocused,
  error,
}) => {
  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => {
          setIsDateFocused(true);
          setShowDatePicker(true);
        }}
      >
        <View style={styles.inputWithIcon}>
          <AppInput
            label="Data di nascita"
            value={dateBirth}
            editable={false}
            pointerEvents="none"
            onFocus={() => setIsDateFocused(true)}
            onBlur={() => setIsDateFocused(false)}
            isFocused={isDateFocused}
            error={error}
          />
          <Icon
            name="calendar"
            size={18}
            color="#000"
            style={styles.iconRight}
          />
        </View>
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={onChangeDate}
          maximumDate={new Date()}
        />
      )}
    </View>
  );
};

export default DatePickerInput;

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 0,
  },
  inputWithIcon: {
    position: "relative",
  },
  iconRight: {
    position: "absolute",
    right: 20,
    top: 19,
  },
});
