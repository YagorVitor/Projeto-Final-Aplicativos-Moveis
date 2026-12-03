import React from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { Button, colors, Icon, s } from "./ui";
export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  busy = false,
  danger = false,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
  danger?: boolean;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!busy) onCancel();
      }}
    >
      <View
        accessibilityViewIsModal
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 24,
          backgroundColor: "#0C241DB0",
        }}
      >
        <Pressable
          accessibilityLabel="Fechar confirmação"
          onPress={() => {
            if (!busy) onCancel();
          }}
          style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0 }}
        />
        <View
          style={{
            padding: 26,
            borderRadius: 24,
            backgroundColor: colors.white,
            maxWidth: 400,
            width: "100%",
            gap: 17,
          }}
        >
          <Icon
            name={danger ? "trash-outline" : "help-circle-outline"}
            color={danger ? colors.red : colors.ink}
            size={30}
          />
          <Text accessibilityRole="header" style={s.cardTitle}>
            {title}
          </Text>
          <Text style={s.body}>{message}</Text>
          <Button
            title={confirmLabel}
            onPress={onConfirm}
            danger={danger}
            loading={busy}
          />
          <Button
            title="Cancelar"
            secondary
            onPress={onCancel}
            disabled={busy}
          />
        </View>
      </View>
    </Modal>
  );
}
