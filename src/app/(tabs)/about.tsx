import React from "react";
import { Linking, Text, View } from "react-native";
import {
  Brand,
  Button,
  Card,
  colors,
  Eyebrow,
  Heading,
  Icon,
  Page,
  s,
} from "../../components/ui";
import { useExpenses } from "../../context/ExpensesContext";
export default function About() {
  const { mode } = useExpenses();
  return (
    <Page>
      <Brand />
      <Heading
        title="Clareza começa no simples."
        subtitle="Um lugar para entender seu dinheiro, sem complicar a vida."
      />
      <View style={{ gap: 18 }}>
        <Card style={{ backgroundColor: colors.ink, gap: 16 }}>
          <Icon name="sunny-outline" size={48} color={colors.green} />
          <Text
            style={{ color: colors.white, fontSize: 22, fontWeight: "600" }}
          >
            Pequenos registros.\nNovas possibilidades.
          </Text>
          <Text style={{ color: "#CBDCD1", lineHeight: 22 }}>
            O Clareia ajuda a transformar despesas do dia a dia em uma visão
            mais consciente do mês.
          </Text>
        </Card>
        <Card style={{ gap: 15 }}>
          <Eyebrow>COMO USAR</Eyebrow>
          {[
            [
              "01",
              "Registre com facilidade",
              "Toque em Nova despesa, informe valor, nome, data e categoria.",
            ],
            [
              "02",
              "Entenda seu mês",
              "Consulte o resumo, busque registros e navegue pelos meses.",
            ],
            [
              "03",
              "Planeje com calma",
              "Defina um orçamento mensal e acompanhe quanto ainda está disponível.",
            ],
          ].map(([number, title, body]) => (
            <View
              key={number}
              style={[s.row, { gap: 15, alignItems: "flex-start" }]}
            >
              <Text style={{ color: "#80966C", fontSize: 18, paddingTop: 3 }}>
                {number}
              </Text>
              <View style={{ flex: 1, gap: 5 }}>
                <Text style={s.cardTitle}>{title}</Text>
                <Text style={s.body}>{body}</Text>
              </View>
            </View>
          ))}
        </Card>
        <Card style={{ gap: 12 }}>
          <View style={[s.row, { gap: 9 }]}>
            <Icon name="cloud-outline" />
            <Text style={s.cardTitle}>Sobre seus dados</Text>
          </View>
          <Text style={s.body}>
            {mode === "firebase"
              ? "Você está usando o Firebase. As alterações confirmadas são guardadas no servidor e consultadas ao abrir o app."
              : "Sem conexão ativa com o Firebase. Na demonstração, os dados são fictícios e temporários."}
          </Text>
          <Text style={s.body}>
            Este é um projeto acadêmico com banco compartilhado e sem login. Use
            somente dados inventados. Não registre dados financeiros ou pessoais
            reais.
          </Text>
        </Card>
        <Card style={{ gap: 12 }}>
          <Eyebrow>FEITO PARA APRENDER</Eyebrow>
          <Text style={s.cardTitle}>Projeto Final · React Native</Text>
          <Text style={s.body}>
            Opção B: controle de despesas. IFSP Campus Araraquara · 2026.
          </Text>
          <Text style={s.body}>
            Desenvolvido com apoio de IA na estrutura, interface, integração,
            testes e documentação. Os conceitos e as decisões estão explicados
            no README.
          </Text>
          <Button
            secondary
            title="Documentação do Expo"
            icon="open-outline"
            onPress={() => void Linking.openURL("https://docs.expo.dev/")}
          />
        </Card>
        <Text
          style={[s.body, { textAlign: "center", fontSize: 11, padding: 12 }]}
        >
          Clareia 1.0 · Um respiro no bolso.
        </Text>
      </View>
    </Page>
  );
}
