import ChevronLeftIcon from "@/assets/icons/chevron-left.svg";
import PlusIcon from "@/assets/icons/plus.svg";
import SearchIcon from "@/assets/icons/search.svg";
import ErrorModal from "@/components/shared/ErrorModal";
import RouteHeading from "@/components/shared/RouteHeading";
import { ModuleItem } from "@/components/training/Module";
import Button from "@/components/ui/Button";
import SearchBar from "@/components/ui/SearchBar";
import { Colors, TextStyles } from "@/constants/theme";
import { useModules } from "@/hooks/useModules";
import { Module } from "@/types/Modules";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ModuleSection = { title: string; data: Module[] };


const compareByName = (a: Module, b: Module) => a.name.localeCompare(b.name);

const ModuleEditor = () => {
  const insets = useSafeAreaInsets();

  const {
    data: modules,
    error,
    refetch,
    isRefetching,
    isLoading,
  } = useModules();

  const [dismissedError, setDismissedError] = useState<Error | null>(null);
  const [search, setSearch] = useState("");

  const sections = useMemo(() => {
    const grouped = (modules ?? []).reduce<ModuleSection[]>((acc, module) => {
      const existing = acc.find(
        (section) => section.title === module.group_name,
      );

      if (existing) {
        existing.data.push(module);
      } else {
        acc.push({
          title: module.group_name,
          data: [module],
        });
      }

      return acc;
    }, []);

    return grouped
      .map((section) => ({
        ...section,
        data: [...section.data].filter((module) =>
          module.name.toLowerCase().includes(search.toLowerCase()),
        ).sort(compareByName),
      }))
      .sort((a, b) =>
        a.title.localeCompare(b.title),
      ).filter((section) =>
        section.data.some((module) =>
          module.name.toLowerCase().includes(search.toLowerCase()),
        ),
      );
  }, [modules, search]);

  const handleBackButton = () => {
    router.back();
  };

  const listHeader = (
    <>
      <View style={styles.headerButtons}>
        <Button
          text="Back"
          onPress={handleBackButton}
          style={styles.backButton}
          contentStyle={styles.backButtonContent}
          variant="transparent"
          iconLeft={ChevronLeftIcon}
        />
      </View>
      <RouteHeading>Module Editor</RouteHeading>
      <Button
        variant="secondary"
        style={styles.createButton}
        text="Create New Module"
        onPress={() => router.navigate("/training/module-editor/create")}
        iconLeft={PlusIcon}
      />
      <SearchBar
        placeholder="Search modules..."
        value={search}
        onChangeText={setSearch}
      />
    </>
  );

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <ErrorModal
        errorCode={error?.message ?? ""}
        visible={!!error && error !== dismissedError}
        onClose={() => setDismissedError(error)}
        subtitle="We're having some trouble loading this content. Please try again later."
      />
      <SectionList
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: insets.top,
          },
        ]}
        sections={sections}
        keyExtractor={(item) => item.id.toString()}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            progressViewOffset={insets.top}
            refreshing={isRefetching && !isLoading}
            onRefresh={refetch}
            colors={[Colors.muted]}
            tintColor={Colors.muted}
          />
        }
        renderSectionHeader={({ section: { title } }) => (
          <Text style={[styles.sectionHeader, TextStyles.largeLabel]}>
            {title}
          </Text>
        )}
        renderSectionFooter={() => <View style={styles.sectionFooter} />}
        stickySectionHeadersEnabled={false}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListFooterComponent={() => <View style={{ height: 40 }} />}
        ListEmptyComponent={
          <View style={styles.noResultsContainer}>
            <SearchIcon width={48} height={48} color={Colors.secondary} />
            <Text style={styles.noResultsText}>
              {search.trim().length > 0
                ? `No Results for "${search}"`
                : "No Results"}
            </Text>
          </View>
        }
        ListHeaderComponent={listHeader}
        renderItem={({ item }) => (
          <ModuleItem
            module={item}
            onPress={() => router.navigate(`/training/module-editor/${item.id}`)}
          />
        )}
      />
    </KeyboardAvoidingView>
  );
};

export default ModuleEditor;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
    paddingHorizontal: 20,
  },
  listContent: {
    flexGrow: 1,
  },
  sectionHeader: {
    marginBottom: 16,
    marginTop: 16,
  },
  sectionFooter: {
    marginBottom: 10,
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  noResultsText: {
    fontFamily: TextStyles.subHeading.fontFamily,
    fontSize: TextStyles.subHeading.fontSize,
    color: Colors.secondary,
    textAlign: "center",
  },
  headerButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  backButton: {
    marginTop: 30,
    alignSelf: "flex-start",
  },
  backButtonContent: {
    paddingLeft: 0,
  },
  createButton: {
    marginBottom: 20,
  },
});
