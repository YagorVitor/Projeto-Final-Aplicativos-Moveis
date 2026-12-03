import React from "react";
import { router } from "expo-router";
import { Brand, EmptyState, Page } from "../components/ui";
export default function NotFound() {
  return (
    <Page>
      <Brand />
      <EmptyState
        title="Este caminho não está por aqui."
        message="Volte para a visão geral e continue de onde parou."
        action="Ir para o início"
        onAction={() => router.replace("/")}
      />
    </Page>
  );
}
