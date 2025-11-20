import { SafeAreaView } from "react-native-safe-area-context";
import { Button, StyleSheet, Text, TextInput, FlatList, View } from "react-native";
import { useState, useEffect } from "react";

async function getGames(){
    const resposta = await fetch(`http://177.44.248.50:8080/games`);
    if (resposta.ok) {
      const payload = await resposta.json();
      return payload;
    }
}

async function getItemById(id){
    const resposta = await fetch(`http://177.44.248.50:8080/games/${id}`);
    if (resposta.ok) {
      const payload = await resposta.json();
      return payload;
    }
}

async function cadastra(title, slug, description, price){
    const resposta = await fetch(`http://177.44.248.50:8080/games`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, slug, description, price }),
    });
    return resposta.ok;
}

async function edita(id, title, slug, description, price){
    const resposta = await fetch(`http://177.44.248.50:8080/games/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, slug, description, price }),
    });
    return resposta.ok;
}

async function apaga(id){
    const resposta = await fetch(`http://177.44.248.50:8080/games/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    return resposta.ok;
}

export default function games() {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [games, setGames] = useState([]);
  const [editingId, setEditingId] = useState(null);

  async function carregarGames(){
    const lista = await getGames();
    setGames(lista);
  }

  async function salvar(){
    const ok = await cadastra(title, slug, description, Number(price));
    if (ok) {
      setTitle("");
      setSlug("");
      setDescription("");
      setPrice("");
      await carregarGames();
    }
  }

  async function atualizar(){
    if (!editingId) return;
    const ok = await edita(editingId, title, slug, description, Number(price));
    if (ok) {
      setTitle("");
      setSlug("");
      setDescription("");
      setPrice("");
      setEditingId(null);
      await carregarGames();
    }
  }

  async function editarTarefa(id){
    const item = await getItemById(id);
    if (!item) return;
    setTitle(item.title);
    setSlug(item.slug);
    setDescription(item.description);
    setPrice(String(item.price));
    setEditingId(id);
  }

  async function excluir(id){
    const ok = await apaga(id);
    if (ok) await carregarGames();
  }

  useEffect(() => {
    carregarGames();
  }, []);

  return (
    <SafeAreaView style={estilos.container}>
      <TextInput
        placeholder="Nome"
        value={title}
        onChangeText={setTitle}
        style={estilos.input}
      />
      <View style={{ flexDirection: "row", gap: 8 }}>
  <TextInput
    placeholder="Slug"
    value={slug}
    onChangeText={setSlug}
    style={[estilos.input, { flex: 1 }]}
  />

  <TextInput
    placeholder="Preço"
    keyboardType="numeric"
    value={price}
    onChangeText={setPrice}
    style={[estilos.input, { flex: 1 }]}
  />
</View>

<TextInput
  placeholder="Descrição"
  value={description}
  onChangeText={setDescription}
  style={estilos.input}
/>
      <View style={estilos.linhaEntrada}>
        <Button title="Salvar" onPress={salvar} disabled={!!editingId} />
        <Button title="Atualizar" onPress={atualizar} disabled={!editingId} />
      </View>
      <View style={{ height: 8 }} />

      <Button title="Recarregar lista" onPress={carregarGames} />

      <FlatList
        data={games}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={estilos.item}>
            <View style={estilos.itemHeader}>
              <Text style={estilos.itemTitulo}>{item.title}</Text>
              <View style={estilos.acoesLinha}>
                <Button title="E" onPress={() => editarTarefa(item.id)} />
                <Button title="x" color="#b91c1c" onPress={() => excluir(item.id)} />
              </View>
            </View>
             <Text>{item.slug}</Text>
            <Text>{item.description}</Text>
            <Text>Preço: {String(item.price)}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8
  },
  linhaEntrada: {
    flexDirection: "row",
    alignGames: "center",
    gap: 8
  },
  item: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 0,
    marginBottom: 10
  },
  itemHeader: {
    flexDirection: "row",
    alignGames: "center",
    justifyContent: "space-between",
    marginBottom: 4
  },
  itemTitulo: {
    fontWeight: "bold",
    marginBottom: 4
  },
  acoesLinha: {
    flexDirection: "row",
    gap: 4
  }
});
