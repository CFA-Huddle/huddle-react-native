import ChecklistIcon from "@/assets/icons/checklist.svg";
import ErrorModal from "@/components/shared/ErrorModal";
import { ModuleItem } from "@/components/training/Module";
import Button from "@/components/ui/Button";
import CloseButton from "@/components/ui/CloseButton";
import ScrollFade from "@/components/ui/ScrollFade";
import SearchBar from "@/components/ui/SearchBar";
import Spinner from "@/components/ui/Spinner";
import { Apercu, Colors, TextStyles } from "@/constants/theme";
import { useLocationUser } from "@/hooks/useLocationUsers";
import { useModules } from "@/hooks/useModules";
import { Module } from "@/types/Modules";
import { router, useLocalSearchParams } from "expo-router";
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

const AssignModule = () => {
    const insets = useSafeAreaInsets();
    const { id } = useLocalSearchParams<{ id: string }>();

    const INITIAL_ASSIGNED_MODULES = [
        "0eefd525-d9f5-4e3b-84fd-6eef13d85b58",
        "bb089616-7fc5-4c3d-a9cb-dbf9c54df25d",
        "491c0b89-1dba-4746-817f-e4d4b3f5350b"
    ];

    const [assignedModules, setAssignedModules] = useState<string[]>(INITIAL_ASSIGNED_MODULES);
    const [search, setSearch] = useState<string>("");
    const handleSaveChanges = () => {
        console.log("save changes", assignedModules);
    }
    const {
        user,
        isLoading: isPending,
    } = useLocationUser(id);

    const {
        data: modules,
        error,
        refetch,
        isRefetching,
        isLoading,
    } = useModules();

    const [dismissedError, setDismissedError] = useState<Error | null>(null);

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
                    module.name.toLowerCase().includes(search.toLowerCase())).sort(compareByName),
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
    }

    const handleModulePress = (module: Module) => {
        if (assignedModules.includes(module.id)) {
            setAssignedModules(assignedModules.filter((id) => id !== module.id));
        } else {
            setAssignedModules([...assignedModules, module.id]);
        }
    }
    return (
        <KeyboardAvoidingView style={styles.container} behavior="padding">
            <ErrorModal
                errorCode={error?.message ?? ""}
                visible={!!error && error !== dismissedError}
                onClose={() => setDismissedError(error)}
                subtitle="We're having some trouble loading this content. Please try again later."
            />
            <Spinner isVisible={isLoading || isPending} />
            <View style={styles.header}>
                <Text style={styles.headerText}>Assign Modules</Text>
                <CloseButton style={styles.closeButton} onPress={handleBackButton} />
            </View>
            <View style={styles.searchContainer}>
                <SearchBar
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search modules..."
                />
            </View>
            <ScrollFade color={Colors.background} height={25}>
                <SectionList
                    style={styles.list}
                    contentContainerStyle={styles.listContent}
                    sections={sections}
                    keyExtractor={(item) => item.id.toString()}
                    keyboardShouldPersistTaps="handled"
                    refreshControl={
                        <RefreshControl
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
                            <ChecklistIcon width={48} height={48} color={Colors.secondary} />
                            <Text style={styles.noResultsText}>
                                No Modules Assigned
                            </Text>
                        </View>
                    }
                    renderItem={({ item, index }) => (
                        <ModuleItem
                            module={item}
                            selected={assignedModules.includes(item.id)}
                            onPress={() => handleModulePress(item)}
                        />
                    )}
                />
            </ScrollFade>

            <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                <Button
                    text="Save Changes"
                    onPress={handleSaveChanges}
                    disabled={
                        INITIAL_ASSIGNED_MODULES.length === assignedModules.length &&
                        INITIAL_ASSIGNED_MODULES.every((id) => assignedModules.includes(id))
                    }
                />
            </View>
        </KeyboardAvoidingView>
    );
};

export default AssignModule;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    searchContainer: {
        paddingHorizontal: 20,
        paddingTop: 10,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    list: {
        flex: 1,
        paddingHorizontal: 20,
        backgroundColor: Colors.background,
    },
    listContent: {
        flexGrow: 1,
        backgroundColor: Colors.background,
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
        alignSelf: "flex-start",
    },
    backButtonContent: {
        paddingLeft: 0,
    },
    createButton: {
        marginBottom: 20,
    },
    header: {
        width: "100%",
        height: 66,
        justifyContent: "center",
        alignItems: "center",
    },
    headerText: {
        fontFamily: Apercu.bold,
        fontSize: 16,
        color: Colors.textPrimary,
        letterSpacing: -0.32,
    },
    closeButton: {
        position: "absolute",
        top: 16,
        right: 16,
    },
    footer: {
        paddingHorizontal: 10,
        paddingTop: 12,
    },
});
