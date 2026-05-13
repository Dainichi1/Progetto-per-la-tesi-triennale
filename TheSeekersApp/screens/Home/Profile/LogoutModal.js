import React from "react";
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";
import styles from "./LogoutModal.styles";

export default function LogoutModal({ visible, onCancel, onConfirm }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.message}>
            Effettuare la disconnessione{"\n"}dall'account?
          </Text>
          <View style={styles.buttonRow}>
            <Pressable style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelText}>Annulla</Text>
            </Pressable>
            <Pressable style={styles.confirmButton} onPress={onConfirm}>
              <Text style={styles.confirmText}>Disconnetti</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
