import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView, Alert } from 'react-native';
import Svg, { Line, Polyline, Circle, Text as SvgText } from 'react-native-svg';
import { API_CONFIG } from '../lib/apiConfig';
import { TokenStorage } from '../lib/tokenStorage';

interface DataPoint {
  timestamp: Date;
  amount: number;
  intervalIndex: number;
}

interface FinanceChartProps {
  currentIncome: number;
  currentSpending: number;
  width?: number;
  height?: number;
}

const FinanceChart: React.FC<FinanceChartProps> = ({ 
  currentIncome,
  currentSpending,
  width = Dimensions.get('window').width - 40,
  height = Dimensions.get('window').height * 0.6 // Default to 60% of screen height
}) => {
  const [incomePoints, setIncomePoints] = useState<DataPoint[]>([]);
  const [spendingPoints, setSpendingPoints] = useState<DataPoint[]>([]);
  const [netPoints, setNetPoints] = useState<DataPoint[]>([]);
  const [maxAmount, setMaxAmount] = useState(100);
  const [minAmount, setMinAmount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const minuteCounter = useRef(0);
  const lastIncome = useRef(currentIncome);
  const lastSpending = useRef(currentSpending);
  const lastNet = useRef(currentIncome - currentSpending);
  const scrollViewRef = useRef<ScrollView>(null);

  // Chart dimensions - make width dynamic based on data points
  const padding = { top: 20, right: 40, bottom: 30, left: 50 };
  const minChartWidth = width - padding.left - padding.right;
  const pointSpacing = 60; // Space between each data point
  const dataPointCount = Math.max(incomePoints.length, spendingPoints.length, netPoints.length);
  const chartWidth = Math.max(minChartWidth, dataPointCount * pointSpacing);
  const chartHeight = height - padding.top - padding.bottom;
  const totalWidth = chartWidth + padding.left + padding.right;

  // Fetch chart data from backend on mount
  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const token = await TokenStorage.getToken();
        if (!token) {
          console.log('No token found, initializing with current values');
          initializeChart();
          return;
        }

        const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CHART_DATA}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.dataPoints && data.dataPoints.length > 0) {
            // Load existing data points from database
            const income: DataPoint[] = [];
            const spending: DataPoint[] = [];
            const net: DataPoint[] = [];

            data.dataPoints.forEach((point: any) => {
              income.push({
                timestamp: new Date(point.timestamp),
                amount: point.income,
                intervalIndex: point.intervalIndex
              });
              spending.push({
                timestamp: new Date(point.timestamp),
                amount: point.spending,
                intervalIndex: point.intervalIndex
              });
              net.push({
                timestamp: new Date(point.timestamp),
                amount: point.net,
                intervalIndex: point.intervalIndex
              });
            });

            setIncomePoints(income);
            setSpendingPoints(spending);
            setNetPoints(net);
            minuteCounter.current = data.dataPoints[data.dataPoints.length - 1].intervalIndex + 1;
            lastIncome.current = currentIncome;
            lastSpending.current = currentSpending;
            lastNet.current = currentIncome - currentSpending;
          } else {
            // No existing data, initialize with current values
            initializeChart();
          }
        } else {
          console.error('Failed to fetch chart data');
          initializeChart();
        }
      } catch (error) {
        console.error('Error fetching chart data:', error);
        initializeChart();
      } finally {
        setIsLoading(false);
      }
    };

    const initializeChart = () => {
      if (incomePoints.length === 0) {
        const initialPoint: DataPoint = {
          timestamp: new Date(),
          amount: currentIncome,
          intervalIndex: 0
        };
        setIncomePoints([{ ...initialPoint, amount: currentIncome }]);
        setSpendingPoints([{ ...initialPoint, amount: currentSpending }]);
        setNetPoints([{ ...initialPoint, amount: currentIncome - currentSpending }]);
        
        // Save initial point to database
        saveDataPointToBackend(currentIncome, currentSpending, 0);
      }
    };

    fetchChartData();
  }, []); // Only run once on mount

  // Add new data point when income or spending changes
  useEffect(() => {
    // Only add points if we have initial data and values have actually changed
    if (incomePoints.length > 0 && 
        (currentIncome !== lastIncome.current || currentSpending !== lastSpending.current)) {
      
      const newIncomePoint: DataPoint = {
        timestamp: new Date(),
        amount: currentIncome,
        intervalIndex: minuteCounter.current
      };
      
      const newSpendingPoint: DataPoint = {
        timestamp: new Date(),
        amount: currentSpending,
        intervalIndex: minuteCounter.current
      };

      const newNetPoint: DataPoint = {
        timestamp: new Date(),
        amount: currentIncome - currentSpending,
        intervalIndex: minuteCounter.current
      };

      setIncomePoints(prev => [...prev, newIncomePoint]);
      setSpendingPoints(prev => [...prev, newSpendingPoint]);
      setNetPoints(prev => [...prev, newNetPoint]);

      // Save to backend
      saveDataPointToBackend(currentIncome, currentSpending, minuteCounter.current);

      minuteCounter.current += 1;
      lastIncome.current = currentIncome;
      lastSpending.current = currentSpending;
      lastNet.current = currentIncome - currentSpending;

      // Auto-scroll to the end to show the latest data point
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [currentIncome, currentSpending]);

  // Auto-scroll animation when chart loads
  useEffect(() => {
    if (!isLoading && scrollViewRef.current && dataPointCount > 0) {
      // Check if chart is wider than screen
      const screenWidth = Dimensions.get('window').width - 40; // Same as chart width calculation
      const chartWidth = totalWidth;
      
      if (chartWidth > screenWidth) {
        // Small delay to ensure chart is rendered
        setTimeout(() => {
          // Scroll to start first
          scrollViewRef.current?.scrollTo({ x: 0, animated: false });
          
          // Then animate to the end with slower speed using multiple steps
          setTimeout(() => {
            const endPosition = chartWidth - screenWidth;
            const steps = 10; // Number of animation steps
            const stepDuration = 200; // Duration per step (ms)
            
            for (let i = 1; i <= steps; i++) {
              setTimeout(() => {
                const progress = i / steps;
                const currentPosition = endPosition * progress;
                scrollViewRef.current?.scrollTo({ x: currentPosition, animated: false });
              }, i * stepDuration);
            }
          }, 300);
        }, 500);
      }
    }
  }, [isLoading, dataPointCount, totalWidth]);

  // Function to save data point to backend
  const saveDataPointToBackend = async (income: number, spending: number, intervalIndex: number) => {
    try {
      const token = await TokenStorage.getToken();
      if (!token) {
        console.log('No token found, skipping save to backend');
        return;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CHART_DATA}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          income,
          spending,
          intervalIndex
        }),
      });

      if (!response.ok) {
        console.error('Failed to save chart data point');
      }
    } catch (error) {
      console.error('Error saving chart data point:', error);
    }
  };

  // Update max/min for dynamic scaling
  useEffect(() => {
    if (incomePoints.length > 0 || spendingPoints.length > 0 || netPoints.length > 0) {
      const allAmounts = [...incomePoints, ...spendingPoints, ...netPoints].map(d => d.amount);
      const max = Math.max(...allAmounts);
      const min = Math.min(...allAmounts);
      
      // Add 10% padding to top and bottom
      const range = max - min || 100;
      setMaxAmount(max + range * 0.1);
      setMinAmount(min - range * 0.1);
    }
  }, [incomePoints, spendingPoints, netPoints]);

  // Convert data point to SVG coordinates
  const getX = (index: number) => {
    const maxLength = Math.max(incomePoints.length, spendingPoints.length, netPoints.length);
    if (maxLength <= 1) return 0;
    return (index / (maxLength - 1)) * chartWidth;
  };

  const getY = (amount: number) => {
    const range = maxAmount - minAmount || 1;
    const normalized = (amount - minAmount) / range;
    return chartHeight - (normalized * chartHeight);
  };

  // Generate polyline points for income, spending, and net
  const incomePolylinePoints = incomePoints
    .map((point, index) => `${getX(index)},${getY(point.amount)}`)
    .join(' ');

  const spendingPolylinePoints = spendingPoints
    .map((point, index) => `${getX(index)},${getY(point.amount)}`)
    .join(' ');

  const netPolylinePoints = netPoints
    .map((point, index) => `${getX(index)},${getY(point.amount)}`)
    .join(' ');

  // Format currency
  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(1)}K`;
    }
    return `$${amount.toFixed(0)}`;
  };

  // Format time
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  // Y-axis labels (5 ticks)
  const yTicks = Array.from({ length: 5 }, (_, i) => {
    const value = minAmount + ((maxAmount - minAmount) * i / 4);
    return value;
  }).reverse();

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Financial Overview</Text>
        <Text style={styles.subtitle}>Loading chart data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Financial Overview</Text>
      <Text style={styles.subtitle}>Income (green) & Spending (red) & Net (yellow) - Scroll to see all data</Text>
      
      <ScrollView 
        horizontal
        ref={scrollViewRef}
        showsHorizontalScrollIndicator={true}
        style={styles.scrollView}
      >
        <Svg width={totalWidth} height={height}>
        {/* Y-axis labels */}
        {yTicks.map((tick, index) => (
          <SvgText
            key={`y-${index}`}
            x={padding.left - 10}
            y={padding.top + (chartHeight * index / 4) + 5}
            fontSize="10"
            fill="#666"
            textAnchor="end"
          >
            {formatCurrency(tick)}
          </SvgText>
        ))}

        {/* Y-axis grid lines */}
        {yTicks.map((tick, index) => (
          <Line
            key={`grid-${index}`}
            x1={padding.left}
            y1={padding.top + (chartHeight * index / 4)}
            x2={padding.left + chartWidth}
            y2={padding.top + (chartHeight * index / 4)}
            stroke="#1e1e1e"
            strokeWidth="1"
            strokeDasharray="4,4"
          />
        ))}

        {/* X-axis */}
        <Line
          x1={padding.left}
          y1={padding.top + chartHeight}
          x2={padding.left + chartWidth}
          y2={padding.top + chartHeight}
          stroke="#333"
          strokeWidth="2"
        />

        {/* Y-axis */}
        <Line
          x1={padding.left}
          y1={padding.top}
          x2={padding.left}
          y2={padding.top + chartHeight}
          stroke="#333"
          strokeWidth="2"
        />

        {/* Data lines */}
        {/* Income line (green) */}
        {incomePoints.length > 1 && (
          <Polyline
            points={incomePolylinePoints}
            fill="none"
            stroke="#00ff00"
            strokeWidth="3"
            transform={`translate(${padding.left}, ${padding.top})`}
          />
        )}

        {/* Spending line (red) */}
        {spendingPoints.length > 1 && (
          <Polyline
            points={spendingPolylinePoints}
            fill="none"
            stroke="#ff4444"
            strokeWidth="3"
            transform={`translate(${padding.left}, ${padding.top})`}
          />
        )}

        {/* Net line (yellow) */}
        {netPoints.length > 1 && (
          <Polyline
            points={netPolylinePoints}
            fill="none"
            stroke="#ffff00"
            strokeWidth="3"
            transform={`translate(${padding.left}, ${padding.top})`}
          />
        )}

        {/* Data points */}
        {/* Income points (green) */}
        {incomePoints.map((point, index) => (
          <Circle
            key={`income-point-${index}`}
            cx={padding.left + getX(index)}
            cy={padding.top + getY(point.amount)}
            r="4"
            fill="#00ff00"
            stroke="#0a0a0a"
            strokeWidth="2"
          />
        ))}

        {/* Spending points (red) */}
        {spendingPoints.map((point, index) => (
          <Circle
            key={`spending-point-${index}`}
            cx={padding.left + getX(index)}
            cy={padding.top + getY(point.amount)}
            r="4"
            fill="#ff4444"
            stroke="#0a0a0a"
            strokeWidth="2"
          />
        ))}

        {/* Net points (yellow) */}
        {netPoints.map((point, index) => (
          <Circle
            key={`net-point-${index}`}
            cx={padding.left + getX(index)}
            cy={padding.top + getY(point.amount)}
            r="4"
            fill="#ffff00"
            stroke="#0a0a0a"
            strokeWidth="2"
          />
        ))}

        {/* X-axis labels (change numbers) */}
        {incomePoints.length > 0 && incomePoints.map((point, index) => {
          // Show label every 3 changes or first/last
          if (index % 3 === 0 || index === incomePoints.length - 1) {
            return (
              <SvgText
                key={`x-${index}`}
                x={padding.left + getX(index)}
                y={padding.top + chartHeight + 20}
                fontSize="9"
                fill="#666"
                textAnchor="middle"
              >
                {index + 1}
              </SvgText>
            );
          }
          return null;
        })}

        {/* Current value indicators */}
        {incomePoints.length > 0 && (
          <SvgText
            x={padding.left + getX(incomePoints.length - 1) - 10}
            y={padding.top + getY(incomePoints[incomePoints.length - 1].amount) - 10}
            fontSize="12"
            fill="#00ff00"
            fontWeight="bold"
            textAnchor="end"
          >
            {formatCurrency(currentIncome)}
          </SvgText>
        )}

        {spendingPoints.length > 0 && (
          <SvgText
            x={padding.left + getX(spendingPoints.length - 1) - 10}
            y={padding.top + getY(spendingPoints[spendingPoints.length - 1].amount) + 20}
            fontSize="12"
            fill="#ff4444"
            fontWeight="bold"
            textAnchor="end"
          >
            {formatCurrency(currentSpending)}
          </SvgText>
        )}

        {netPoints.length > 0 && (
          <SvgText
            x={padding.left + getX(netPoints.length - 1) - 10}
            y={padding.top + getY(netPoints[netPoints.length - 1].amount) - 10}
            fontSize="12"
            fill="#ffff00"
            fontWeight="bold"
            textAnchor="end"
          >
            {formatCurrency(currentIncome - currentSpending)}
          </SvgText>
        )}
        </Svg>
      </ScrollView>

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Data Points</Text>
          <Text style={styles.statValue}>{Math.max(incomePoints.length, spendingPoints.length, netPoints.length)}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Changes</Text>
          <Text style={styles.statValue}>{Math.max(incomePoints.length, spendingPoints.length, netPoints.length)}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Net</Text>
          <Text style={[styles.statValue, { color: currentIncome - currentSpending >= 0 ? '#00ff00' : '#ff4444' }]}>
            {formatCurrency(currentIncome - currentSpending)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e1e1e',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00ff00',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 16,
  },
  scrollView: {
    flex: 1,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#1e1e1e',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});

export default FinanceChart;