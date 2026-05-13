import React from "react";
import { View } from "react-native";
import FloatingLabelInput from "./FloatingLabelInput";
import FormErrors from "./FormErrors";
import sharedStyles from "./SharedStyles";

const AppInput = ({
  label,
  value,
  onChangeText,
  floatingLabel = false,
  error,
  onFocus,
  onBlur,
  isFocused,
  secureTextEntry,
  placeholder,
  ...props
}) => {
  const inputStyles = [error && sharedStyles.inputError];

  return (
    <View style={sharedStyles.inputContainer}>
      <FloatingLabelInput
        label={floatingLabel ? label : undefined}
        placeholder={!floatingLabel ? placeholder || label : undefined}
        placeholderTextColor="#818A99"
        disableFloatingLabel={!floatingLabel}
        value={value}
        onChangeText={onChangeText}
        inputStyle={inputStyles}
        onFocus={onFocus}
        onBlur={onBlur}
        secureTextEntry={secureTextEntry}
        isFocused={isFocused}
        {...props}
      />

      <FormErrors errors={error ? [error] : []} />
    </View>
  );
};

export default AppInput;
