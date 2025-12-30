import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  Image,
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
        Alert.alert("Error", "Failed to load dashboard");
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
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello,</Text>
            <Text style={styles.userName}>{data.user.name}</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.carouselContainer}>
          <ScrollView
            ref={scrollViewRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(event) => {
              const slideIndex = Math.round(
                event.nativeEvent.contentOffset.x / (width * 0.9)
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
          <Text style={styles.sectionTitle}>Students</Text>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{data.dashboard.student.Boy}</Text>
              <Text style={styles.statLabel}>Boys</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {data.dashboard.student.Girl}
              </Text>
              <Text style={styles.statLabel}>Girls</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {data.dashboard.student.Boy + data.dashboard.student.Girl}
              </Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
          </View>

          <Text style={[styles.sectionTitle, styles.sectionTitleMargin]}>
            Financials
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                ₹{(data.dashboard.amount.Total / 1000).toFixed(0)}k
              </Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                ₹{(data.dashboard.amount.Paid / 1000).toFixed(0)}k
              </Text>
              <Text style={styles.statLabel}>Paid</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                ₹{(data.dashboard.amount.due / 1000).toFixed(0)}k
              </Text>
              <Text style={styles.statLabel}>Due</Text>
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
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 24,
    paddingTop: 60,
  },
  greeting: {
    fontSize: 16,
    color: "rgba(255,255,255,0.8)",
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#fff",
  },
  logoutButton: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  carouselContainer: {
    marginBottom: 24,
  },
  carouselItem: {
    width: width * 0.9,
    height: 180,
    marginHorizontal: width * 0.05,
    borderRadius: 16,
    overflow: "hidden",
  },
  carouselImage: {
    width: "100%",
    height: "100%",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 12,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.4)",
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: "#fff",
    width: 24,
  },
  statsContainer: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    minHeight: 400,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 16,
  },
  sectionTitleMargin: {
    marginTop: 24,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#f8f8f8",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: "#666",
  },
});
