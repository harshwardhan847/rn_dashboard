import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { clearToken, getDashboard } from "../services/api";

const { width } = Dimensions.get("window");

interface DashboardData {
  user: {
    name: string;
    mobile: string;
  };
  dashboard: {
    carousel: string[];
    student: {
      Boy: number;
      Girl: number;
    };
    amount: {
      Total: number;
      Paid: number;
      due: number;
    };
    color: {
      dynamic_color: string;
    };
  };
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const router = useRouter();

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (data?.dashboard.carousel) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => {
          const next = (prev + 1) % data.dashboard.carousel.length;
          scrollViewRef.current?.scrollTo({
            x: next * width * 0.9,
            animated: true,
          });
          return next;
        });
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [data]);

  const fetchDashboard = async () => {
    try {
      const response = await getDashboard();
      if (response.status) {
        setData(response);
      } else {
        if (response.msg === "Invalid or expired token") {
          await clearToken();
          router.replace("/login");
        } else {
          Alert.alert("Error", "Failed to load dashboard");
        }
      }
    } catch (error) {
      Alert.alert("Error", "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await clearToken();
    router.replace("/login");
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const response = await getDashboard();
      if (response.status) {
        setData(response);
      } else {
        await clearToken();
        router.replace("/login");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to refresh data");
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!data) {
    return null;
  }

  const backgroundColor = data.dashboard.color.dynamic_color;

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#fff"
            colors={["#fff"]}
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.userInfo}>
            <Text style={styles.greeting}>Welcome back</Text>
            <Text style={styles.userName}>{data.user.name}</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>⎋</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.carouselContainer}>
          <ScrollView
            ref={scrollViewRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            snapToInterval={width - 48}
            contentContainerStyle={styles.carouselContent}
            onMomentumScrollEnd={(event) => {
              const slideIndex = Math.round(
                event.nativeEvent.contentOffset.x / (width - 48)
              );
              setCurrentSlide(slideIndex);
            }}
          >
            {data.dashboard.carousel.map((imageUrl, index) => (
              <View key={index} style={styles.carouselItem}>
                <Image
                  source={{ uri: imageUrl }}
                  style={styles.carouselImage}
                  resizeMode="cover"
                />
              </View>
            ))}
          </ScrollView>
          <View style={styles.pagination}>
            {data.dashboard.carousel.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.paginationDot,
                  currentSlide === index && styles.paginationDotActive,
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Students</Text>
            <View style={styles.totalBadge}>
              <Text style={styles.totalBadgeText}>
                {data.dashboard.student.Boy + data.dashboard.student.Girl}
              </Text>
            </View>
          </View>

          <View style={styles.statsGrid}>
            <View style={[styles.statCard, styles.statCardPrimary]}>
              <View style={styles.statIcon}>
                <Text style={styles.statIconText}>♂</Text>
              </View>
              <Text style={styles.statValue}>{data.dashboard.student.Boy}</Text>
              <Text style={styles.statLabel}>Boys</Text>
            </View>

            <View style={[styles.statCard, styles.statCardSecondary]}>
              <View style={styles.statIcon}>
                <Text style={styles.statIconText}>♀</Text>
              </View>
              <Text style={styles.statValue}>
                {data.dashboard.student.Girl}
              </Text>
              <Text style={styles.statLabel}>Girls</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Financials</Text>

          <View style={styles.financialCard}>
            <View style={styles.financialRow}>
              <View style={styles.financialItem}>
                <Text style={styles.financialLabel}>Total Amount</Text>
                <Text style={styles.financialValue}>
                  ₹{data.dashboard.amount.Total.toLocaleString("en-IN")}
                </Text>
              </View>
            </View>

            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${
                      (data.dashboard.amount.Paid /
                        data.dashboard.amount.Total) *
                      100
                    }%`,
                    backgroundColor,
                  },
                ]}
              />
            </View>

            <View style={styles.financialDetails}>
              <View style={styles.financialDetailItem}>
                <View style={[styles.indicator, { backgroundColor }]} />
                <Text style={styles.detailLabel}>Paid</Text>
                <Text style={styles.detailValue}>
                  ₹{data.dashboard.amount.Paid.toLocaleString("en-IN")}
                </Text>
              </View>
              <View style={styles.financialDetailItem}>
                <View style={[styles.indicator, styles.indicatorDue]} />
                <Text style={styles.detailLabel}>Due</Text>
                <Text style={styles.detailValue}>
                  ₹{data.dashboard.amount.due.toLocaleString("en-IN")}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
    fontWeight: "500",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
  },
  userInfo: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    marginBottom: 4,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
  userName: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.5,
  },
  logoutButton: {
    width: 40,
    height: 40,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backdropFilter: "blur(10px)",
  },
  logoutText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
  },
  carouselContainer: {
    marginBottom: 32,
  },
  carouselContent: {
    paddingHorizontal: 24,
  },
  carouselItem: {
    width: width - 48,
    height: 200,
    marginRight: 16,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  carouselImage: {
    width: "100%",
    height: "100%",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 16,
  },
  paginationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.5)",
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: "#fff",
    width: 20,
  },
  statsContainer: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 40,
    minHeight: 500,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1a1a1a",
    letterSpacing: -0.5,
  },
  totalBadge: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  totalBadgeText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  statsGrid: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    borderRadius: 20,
    padding: 24,
    alignItems: "flex-start",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statCardPrimary: {
    backgroundColor: "#f8f9ff",
  },
  statCardSecondary: {
    backgroundColor: "#fff5f8",
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.05)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  statIconText: {
    fontSize: 20,
  },
  statValue: {
    fontSize: 32,
    fontWeight: "800",
    color: "#1a1a1a",
    marginBottom: 4,
    letterSpacing: -1,
  },
  statLabel: {
    fontSize: 13,
    color: "#666",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: "#f0f0f0",
    marginVertical: 32,
  },
  financialCard: {
    backgroundColor: "#fafafa",
    borderRadius: 20,
    padding: 24,
    marginTop: 20,
  },
  financialRow: {
    marginBottom: 20,
  },
  financialItem: {
    gap: 8,
  },
  financialLabel: {
    fontSize: 13,
    color: "#666",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  financialValue: {
    fontSize: 36,
    fontWeight: "800",
    color: "#1a1a1a",
    letterSpacing: -1,
  },
  progressBar: {
    height: 8,
    backgroundColor: "#e8e8e8",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 20,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  financialDetails: {
    flexDirection: "row",
    gap: 24,
  },
  financialDetailItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  indicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  indicatorDue: {
    backgroundColor: "#e8e8e8",
  },
  detailLabel: {
    fontSize: 12,
    color: "#999",
    fontWeight: "600",
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1a1a1a",
  },
});
