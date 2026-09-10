import ChecklistIcon from "@/assets/icons/checklist.svg";
import ChevronLeftIcon from "@/assets/icons/chevron-left.svg";
import PlusIcon from "@/assets/icons/plus.svg";
import ErrorModal from "@/components/shared/ErrorModal";
import RouteHeading from "@/components/shared/RouteHeading";
import { ModuleItem } from "@/components/training/Module";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { Colors, TextStyles } from "@/constants/theme";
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

const TeamTrainingProfile = () => {
    const insets = useSafeAreaInsets();
    const { id } = useLocalSearchParams<{ id: string }>();

    const ASSIGNED_MODULE_IDS = [
        "0eefd525-d9f5-4e3b-84fd-6eef13d85b58",
        "bb089616-7fc5-4c3d-a9cb-dbf9c54df25d",
        "491c0b89-1dba-4746-817f-e4d4b3f5350b"
    ];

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

            if (!ASSIGNED_MODULE_IDS.includes(module.id)) {
                return acc;
            }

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
                data: [...section.data].filter((module) => ASSIGNED_MODULE_IDS.includes(module.id)).sort(compareByName),
            }))
            .sort((a, b) =>
                a.title.localeCompare(b.title),
            );
    }, [modules, ASSIGNED_MODULE_IDS]);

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
                <Button
                    variant="secondary"
                    style={styles.backButton}
                    text="Assign Modules"
                    onPress={() => router.navigate(`/training/team-training/${id}/assign-module`)}
                    iconLeft={PlusIcon}
                />
            </View>
            <RouteHeading>{user?.first_name + " " + user?.last_name}</RouteHeading>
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
            <Spinner isVisible={isLoading || isPending} />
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
                        <ChecklistIcon width={48} height={48} color={Colors.secondary} />
                        <Text style={styles.noResultsText}>
                            No Modules Assigned
                        </Text>
                    </View>
                }
                ListHeaderComponent={listHeader}
                renderItem={({ item }) => (
                    <ModuleItem
                        module={item}
                        progress={100}
                        onPress={() =>
                            router.navigate(
                                `/training/team-training/${id}/${item.id}`,
                            )
                        }
                    />
                )}
            />
        </KeyboardAvoidingView>
    );
};

export default TeamTrainingProfile;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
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
