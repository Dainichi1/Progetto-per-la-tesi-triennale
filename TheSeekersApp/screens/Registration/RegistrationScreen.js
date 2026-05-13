// RegistrationScreen.js
import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Formik } from "formik";
import * as Yup from "yup";
import GradientButton from "../../components/GradientButtonAccess";
import AppInput from "../../components/AppInput";
import DatePickerInput from "../../components/DatePickerInput";
import PasswordInput from "../../components/PasswordInput";
import CheckboxRow from "../../components/CheckboxRow";
import ModalInfo from "../../components/ModalInfo";
import styles from "./RegistrationScreen.styles";
import { registerUser } from "../../services/registerUser";

const validationSchema = Yup.object().shape({
  nome: Yup.string()
    .trim()
    .min(3, "Il nome deve essere compreso tra 3 e 50 caratteri")
    .max(50, "Il nome deve essere compreso tra 3 e 50 caratteri")
    .required("Campo nome obbligatorio"),
  lastname: Yup.string()
    .trim()
    .min(3, "Il cognome deve essere compreso tra 3 e 50 caratteri")
    .max(50, "Il cognome deve essere compreso tra 3 e 50 caratteri")
    .required("Campo cognome obbligatorio"),
  nick: Yup.string()
    .trim()
    .min(4, "Il nickname deve essere compreso tra 4 e 50 caratteri")
    .max(50, "Il nickname deve essere compreso tra 4 e 50 caratteri")
    .required("Campo nickname obbligatorio"),
  email: Yup.string()
    .email("Formato email non valido")
    .required("Campo email obbligatorio"),
  password: Yup.string()
    .required("Campo password obbligatorio")
    .test(
      "password-strength",
      "La password deve contenere almeno 6 caratteri, una maiuscola e un carattere speciale",
      (value) => {
        if (!value) return false;
        const hasMinLength = value.length >= 6;
        const hasUppercase = /[A-Z]/.test(value);
        const hasSpecialChar = /[^A-Za-z0-9]/.test(value);
        return hasMinLength && hasUppercase && hasSpecialChar;
      },
    ),

  confPsw: Yup.string()
    .oneOf([Yup.ref("password"), null], "Le password non coincidono")
    .required("Conferma password obbligatoria"),
});

const RegistrationScreen = () => {
  const navigation = useNavigation();

  // Focus di ogni input
  const [isNameFocused, setIsNameFocused] = useState(false);
  const [isLastNameFocused, setIsLastNameFocused] = useState(false);
  const [isNickFocused, setIsNickFocused] = useState(false);
  const [isDateFocused, setIsDateFocused] = useState(false);
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPswFocused, setIsPswFocused] = useState(false);
  const [isConfPswFocused, setIsConfPswFocused] = useState(false);

  // Data di nascita
  const [date, setDate] = useState(new Date());
  const [dateBirth, setDateBirth] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateError, setDateError] = useState("");

  // checkboxes
  const [isTermsChecked, setIsTermsChecked] = useState(false);
  const [isPrivacyChecked, setIsPrivacyChecked] = useState(false);
  const [termsError, setTermsError] = useState("");
  const [privacyError, setPrivacyError] = useState("");

  // Modali per le info
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  // Icona "occhio"
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const onChangeDate = (event, selectedDate) => {
    setShowDatePicker(false);
    if (!selectedDate) {
      setDateBirth("");
      setDateError("Campo data di nascita obbligatorio");
      return;
    }
    setDate(selectedDate);
    const iso = selectedDate.toISOString().split("T")[0];
    setDateBirth(iso);
    setIsDateFocused(false);

    const today = new Date();
    const fourteen = new Date(
      today.getFullYear() - 14,
      today.getMonth(),
      today.getDate(),
    );
    setDateError(
      selectedDate > fourteen
        ? "Devi avere almeno 14 anni per registrarti."
        : "",
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="always"
        >
          <View style={styles.header}>
            <Text style={styles.title}>Crea il tuo Account</Text>
          </View>

          <Formik
            initialValues={{
              nome: "",
              lastname: "",
              nick: "",
              email: "",
              password: "",
              confPsw: "",
            }}
            validationSchema={validationSchema}
            onSubmit={async (values, { resetForm, setFieldError }) => {
              // reset manual errors
              setDateError("");
              setTermsError("");
              setPrivacyError("");

              let valid = true;
              if (!dateBirth) {
                setDateError("Campo data di nascita obbligatorio");
                valid = false;
              }
              if (!isTermsChecked) {
                setTermsError(
                  "Devi accettare il trattamento dei dati personali",
                );
                valid = false;
              }
              if (!isPrivacyChecked) {
                setPrivacyError("Devi accettare i Termini e Condizioni");
                valid = false;
              }
              if (!valid) return;

              const formData = {
                nome: values.nome.trim(),
                cognome: values.lastname.trim(),
                nickname: values.nick.trim(),
                email: values.email.trim(),
                password: values.password,
                dataNascita: dateBirth,
              };

              try {
                const result = await registerUser(formData);
                if (result.success) {
                  resetForm();
                  navigation.navigate("Successfull");
                } else {
                  // now set field errors under the correct inputs
                  if (result.message.includes("Nickname")) {
                    setFieldError("nick", "Nickname già utilizzato");
                  }
                  if (result.message.includes("Email")) {
                    setFieldError("email", "Email già utilizzata");
                  }
                  // don't navigate away—errors will show under fields
                }
              } catch {
                navigation.navigate("Unsuccessfull");
              }
            }}
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              values,
              errors,
              touched,
            }) => {
              // build summary of all errors, including manual ones
              const errorBlocks = [
                { id: "nome", value: touched.nome && errors.nome },
                { id: "lastname", value: touched.lastname && errors.lastname },
                { id: "nick", value: touched.nick && errors.nick },
                { id: "email", value: touched.email && errors.email },
                { id: "password", value: touched.password && errors.password },
                { id: "confPsw", value: touched.confPsw && errors.confPsw },
                { id: "date", value: dateError },
                { id: "terms", value: termsError },
                { id: "privacy", value: privacyError },
              ];

              return (
                <>
                  {/* summary in cima */}
                  {errorBlocks.map((errObj) =>
                    errObj.value ? (
                      <View style={styles.errorSummary} key={errObj.id}>
                        <Text style={styles.errorSummaryText}>
                          {errObj.value}
                        </Text>
                      </View>
                    ) : null,
                  )}

                  <View style={styles.formContainer}>
                    <View style={styles.formGroup}>
                      <AppInput
                        label="Nome"
                        value={values.nome}
                        onChangeText={handleChange("nome")}
                        onBlur={() => {
                          handleBlur("nome");
                          setIsNameFocused(false);
                        }}
                        onFocus={() => setIsNameFocused(true)}
                        isFocused={isNameFocused}
                        floatingLabel
                        error={touched.nome && errors.nome ? errors.nome : ""}
                      />

                      <AppInput
                        label="Cognome"
                        value={values.lastname}
                        onChangeText={handleChange("lastname")}
                        onBlur={() => {
                          handleBlur("lastname");
                          setIsLastNameFocused(false);
                        }}
                        onFocus={() => setIsLastNameFocused(true)}
                        isFocused={isLastNameFocused}
                        floatingLabel
                        error={
                          touched.lastname && errors.lastname
                            ? errors.lastname
                            : ""
                        }
                      />

                      <AppInput
                        label="Nickname"
                        value={values.nick}
                        onChangeText={handleChange("nick")}
                        onBlur={() => {
                          handleBlur("nick");
                          setIsNickFocused(false);
                        }}
                        onFocus={() => setIsNickFocused(true)}
                        isFocused={isNickFocused}
                        floatingLabel
                        autoCapitalize="none"
                        error={touched.nick && errors.nick ? errors.nick : ""}
                      />

                      <DatePickerInput
                        date={date}
                        setDate={setDate}
                        dateBirth={dateBirth}
                        setDateBirth={setDateBirth}
                        showDatePicker={showDatePicker}
                        setShowDatePicker={setShowDatePicker}
                        isDateFocused={isDateFocused}
                        setIsDateFocused={setIsDateFocused}
                        onChangeDate={onChangeDate}
                        error={dateError}
                      />

                      <AppInput
                        label="Indirizzo email"
                        value={values.email}
                        onChangeText={handleChange("email")}
                        onBlur={() => {
                          handleBlur("email");
                          setIsEmailFocused(false);
                        }}
                        onFocus={() => setIsEmailFocused(true)}
                        isFocused={isEmailFocused}
                        floatingLabel
                        autoCapitalize="none"
                        error={
                          touched.email && errors.email ? errors.email : ""
                        }
                      />

                      <PasswordInput
                        placeholder="Password"
                        value={values.password}
                        onChangeText={handleChange("password")}
                        onBlur={() => {
                          handleBlur("password");
                          setIsPswFocused(false);
                        }}
                        onFocus={() => setIsPswFocused(true)}
                        showPassword={showPassword}
                        setShowPassword={setShowPassword}
                        isFocused={isPswFocused}
                        error={
                          touched.password && errors.password
                            ? errors.password
                            : ""
                        }
                        autoCapitalize="none"
                      />

                      <PasswordInput
                        placeholder="Conferma Password"
                        value={values.confPsw}
                        onChangeText={handleChange("confPsw")}
                        onBlur={() => {
                          handleBlur("confPsw");
                          setIsConfPswFocused(false);
                        }}
                        onFocus={() => setIsConfPswFocused(true)}
                        showPassword={showConfirmPassword}
                        setShowPassword={setShowConfirmPassword}
                        isFocused={isConfPswFocused}
                        error={
                          touched.confPsw && errors.confPsw
                            ? errors.confPsw
                            : ""
                        }
                        autoCapitalize="none"
                      />

                      <CheckboxRow
                        checked={isTermsChecked}
                        onPress={() => setIsTermsChecked(!isTermsChecked)}
                        label={
                          <Text style={styles.checkboxLabel}>
                            Acconsento al trattamento dei miei dati personali (
                            <Text
                              style={styles.linkText}
                              onPress={() => setShowPrivacyModal(true)}
                            >
                              leggi informativa
                            </Text>
                            )
                          </Text>
                        }
                        error={termsError}
                        style={{ marginTop: 5 }}
                      />

                      <CheckboxRow
                        checked={isPrivacyChecked}
                        onPress={() => setIsPrivacyChecked(!isPrivacyChecked)}
                        label={
                          <Text style={styles.checkboxLabel}>
                            Accetto i Termini e Condizioni (
                            <Text
                              style={styles.linkText}
                              onPress={() => setShowTermsModal(true)}
                            >
                              leggi informativa
                            </Text>
                            )
                          </Text>
                        }
                        error={privacyError}
                      />

                      <View style={styles.button}>
                        <GradientButton
                          title="Registrati"
                          onPress={handleSubmit}
                        />
                      </View>

                      <Pressable onPress={() => navigation.navigate("Welcome")}>
                        <Text style={styles.textDis}>Annulla</Text>
                      </Pressable>
                    </View>
                  </View>
                </>
              );
            }}
          </Formik>

          <ModalInfo
            visible={showPrivacyModal}
            onClose={() => setShowPrivacyModal(false)}
            title="Dati personali"
            text="Testo dati personali"
          />
          <ModalInfo
            visible={showTermsModal}
            onClose={() => setShowTermsModal(false)}
            title="Termini e Condizioni"
            text="Testo termini e condizioni"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default RegistrationScreen;
