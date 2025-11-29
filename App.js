// App.js
import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, SafeAreaView } from "react-native";
 
export default function App() {
  const [display, setDisplay] = useState("0");
  const [prev, setPrev] = useState(null);     // número anterior
  const [op, setOp] = useState(null);         // operação atual: "+", "-", "×", "÷"
  const [justEvaluated, setJustEvaluated] = useState(false);
 
  const inputDigit = (d) => {
    setDisplay((cur) => {
      if (justEvaluated) {
        setJustEvaluated(false);
        return d === "." ? "0." : String(d);
      }
      if (cur === "0" && d !== ".") return String(d);
      if (d === "." && cur.includes(".")) return cur;
      return cur + String(d);
    });
  };
 
  const clearAll = () => {
    setDisplay("0");
    setPrev(null);
    setOp(null);
    setJustEvaluated(false);
  };
 
  const backspace = () => {
    setDisplay((cur) => (justEvaluated ? "0" : cur.length <= 1 ? "0" : cur.slice(0, -1)));
    setJustEvaluated(false);
  };
 
  const toggleSign = () => {
    setDisplay((cur) => (cur.startsWith("-") ? cur.slice(1) : cur === "0" ? "0" : "-" + cur));
  };
 
  const toNumber = (s) => {
    // Trata inputs como "-", "." etc.
    if (s === "-" || s === "." || s === "-.") return 0;
    return parseFloat(s);
  };
 
  const doPercent = () => {
    setDisplay((cur) => {
      const curr = toNumber(cur);
      if (prev != null && op) {
        // comportamento Android/iOS: % relativo ao número anterior
        return String(prev * (curr / 100));
      }
      return String(curr / 100);
    });
  };
 
  const chooseOp = (nextOp) => {
    if (op && !justEvaluated) {
      // se já tem op pendente, resolve antes de trocar
      equals();
      setOp(nextOp);
      return;
    }
    setPrev(toNumber(display));
    setOp(nextOp);
    setJustEvaluated(false);
    setDisplay("0");
  };
 
  const compute = (a, b, oper) => {
    switch (oper) {
      case "+": return a + b;
      case "-": return a - b;
      case "×": return a * b;
      case "÷": return b === 0 ? NaN : a / b;
      default: return b;
    }
  };
 
  const equals = () => {
    if (op == null || prev == null) {
      setJustEvaluated(true);
      return;
    }
    const curr = toNumber(display);
    const res = compute(prev, curr, op);
    setDisplay(Number.isNaN(res) || !Number.isFinite(res) ? "Erro" : String(res));
    setPrev(res);
    setJustEvaluated(true);
    setOp(null);
  };
 
  // Formatação simples para o visor
  const pretty = (val) => {
    if (val === "Erro") return val;
    const n = Number(val);
    if (!Number.isFinite(n)) return val;
    // Evita notação científica comum com números muito grandes
    const s = String(val);
    if (s.includes("."))
      return trimTrailingZeros(s);
    return s;
  };
 
  const trimTrailingZeros = (s) => {
    if (!s.includes(".")) return s;
    const t = s.replace(/\.?0+$/, "");
    return t.length ? t : "0";
  };
 
  const Btn = ({ label, onPress, type, wide }) => (
<Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        type === "op" && styles.btnOp,
        type === "func" && styles.btnFunc,
        type === "eq" && styles.btnEq,
        wide && styles.btnWide,
        pressed && styles.btnPressed,
      ]}
>
<Text style={[
        styles.btnText,
        type === "op" && styles.btnTextStrong,
        type === "eq" && styles.btnTextEq,
      ]}>
        {label}
</Text>
</Pressable>
  );
 
  return (
<SafeAreaView style={styles.safe}>
<View style={styles.container}>
        {/* Visor */}
<View style={styles.displayWrap}>
<Text numberOfLines={1} adjustsFontSizeToFit style={styles.display}>
            {pretty(display)}
</Text>
</View>
 
        {/* Linha de funções */}
<View style={styles.row}>
<Btn label="AC" onPress={clearAll} type="func" />
<Btn label="±" onPress={toggleSign} type="func" />
<Btn label="%" onPress={doPercent} type="func" />
<Btn label="÷" onPress={() => chooseOp("÷")} type="op" />
</View>
 
        <View style={styles.row}>
<Btn label="7" onPress={() => inputDigit("7")} />
<Btn label="8" onPress={() => inputDigit("8")} />
<Btn label="9" onPress={() => inputDigit("9")} />
<Btn label="×" onPress={() => chooseOp("×")} type="op" />
</View>
 
        <View style={styles.row}>
<Btn label="4" onPress={() => inputDigit("4")} />
<Btn label="5" onPress={() => inputDigit("5")} />
<Btn label="6" onPress={() => inputDigit("6")} />
<Btn label="−" onPress={() => chooseOp("-")} type="op" />
</View>
 
        <View style={styles.row}>
<Btn label="1" onPress={() => inputDigit("1")} />
<Btn label="2" onPress={() => inputDigit("2")} />
<Btn label="3" onPress={() => inputDigit("3")} />
<Btn label="+" onPress={() => chooseOp("+")} type="op" />
</View>
 
        <View style={styles.row}>
<Btn label="0" onPress={() => inputDigit("0")} wide />
<Btn label="." onPress={() => inputDigit(".")} />
<Btn label="=" onPress={equals} type="eq" />
</View>
 
        {/* Backspace discreto abaixo */}
<View style={styles.backRow}>
<Btn label="⌫" onPress={backspace} type="func" />
</View>
</View>
</SafeAreaView>
  );
}
 
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0b0f14" },
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 24, backgroundColor: "#0b0f14" },
 
  displayWrap: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "flex-end",
    padding: 12,
    marginBottom: 8,
  },
  display: {
    color: "#e6edf3",
    fontSize: 64,
    fontWeight: "700",
    letterSpacing: 1,
  },
 
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  backRow: { alignItems: "flex-end", marginTop: 4, marginBottom: 8 },
 
  btn: {
    flex: 1,
    backgroundColor: "#18202a",
    marginHorizontal: 6,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  btnWide: { flex: 2.1 },
 
  btnOp: { backgroundColor: "#243140", borderWidth: 1, borderColor: "#2f3e51" },
  btnFunc: { backgroundColor: "#141b22" },
  btnEq: { backgroundColor: "#ff8a00" },
 
  btnPressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
 
  btnText: { color: "#d0d7de", fontSize: 24, fontWeight: "700" },
  btnTextStrong: { color: "#9ecbff" },
  btnTextEq: { color: "#1b0b00" },
});