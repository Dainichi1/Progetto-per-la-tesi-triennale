import React from "react";
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";

const ModalInfo = ({ visible, onClose, title, text }) => {
  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalText}>{text}</Text>

          <Pressable onPress={onClose} style={styles.modalButton}>
            <Text style={styles.modalButtonText}>Chiudi</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

export default ModalInfo;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 10,
    width: "85%",
    alignItems: "center",
    elevation: 5,
  },
  modalTitle: {
    fontFamily: "DMSans-Bold",
    fontSize: 18,
    marginBottom: 10,
  },
  modalText: {
    fontFamily: "Manrope-Regular",
    fontSize: 14,
    color: "#1C2129",
    marginBottom: 20,
    textAlign: "center",
  },
  modalButton: {
    backgroundColor: "#83BC39",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  modalButtonText: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "DMSans-Bold",
  },
});
