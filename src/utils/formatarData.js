export function paraData(timestampOuMs) {
  if (!timestampOuMs) return new Date();
  if (typeof timestampOuMs.toDate === "function") {
    return timestampOuMs.toDate();
  }
  if (timestampOuMs instanceof Date) {
    return timestampOuMs;
  }
  return new Date(timestampOuMs);
}

export function formatarHora(dataEntrada) {
  const data = paraData(dataEntrada);
  return data.toLocaleTimeString("pt-PT", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function semData(dataEntrada) {
  return !dataEntrada || (typeof dataEntrada === "number" && dataEntrada <= 0);
}

export function formatarDataHora(dataEntrada) {
  if (semData(dataEntrada)) return "";
  const data = paraData(dataEntrada);
  const dia = data.toLocaleDateString("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const hora = formatarHora(data);
  return `${dia} • ${hora}`;
}

export function formatarChaveDia(dataEntrada) {
  if (semData(dataEntrada)) return "sem-data";
  const data = paraData(dataEntrada);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

export function eHoje(dataEntrada) {
  if (semData(dataEntrada)) return false;
  return formatarChaveDia(dataEntrada) === formatarChaveDia(new Date());
}

export function formatarEtiquetaDia(chaveDia) {
  if (chaveDia === "sem-data") return "Sem data";
  const chaveHoje = formatarChaveDia(new Date());
  const ontem = new Date();
  ontem.setDate(ontem.getDate() - 1);
  const chaveOntem = formatarChaveDia(ontem);

  if (chaveDia === chaveHoje) return "Hoje";
  if (chaveDia === chaveOntem) return "Ontem";

  const [ano, mes, dia] = chaveDia.split("-").map(Number);
  const data = new Date(ano, mes - 1, dia);
  return data.toLocaleDateString("pt-PT", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatarCabecalhoHoje() {
  return new Date().toLocaleDateString("pt-PT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
