// Professional Trading Analysis Engine - Advanced AI Chart Analyzer v6.0
'use strict';

const config = {
    debug: true,
    candles: {
        scanCount: 100,
        minWidth: 3,
        chartAreaRatio: 0.85,
        greenCandle: (r, g, b) => g > r * 1.2 && g > b * 1.2 && g > 80,
        redCandle: (r, g, b) => r > g * 1.2 && r > b * 1.2 && r > 80,
        dojiBodyRatio: 0.1,
        wickRatio: 2.0
    },
    supportResistance: {
        zoneProximity: 0.02,
        minTouches: 3,
        clusterTolerance: 0.015
    },
    donchian: {
        periods: [20, 50],
        breakoutThreshold: 0.02
    },
    scores: {
        doji: 1.5, hammer: 3.0, shootingStar: 3.0, engulfing: 4.0,
        harami: 3.5, piercingLine: 3.5, darkCloudCover: 3.5,
        morningStar: 5.0, eveningStar: 5.0, threeWhiteSoldiers: 4.5,
        threeBlackCrows: 4.5, strongSupport: 5.0, strongResistance: 5.0,
        upperBreakout: 4.0, lowerBreakout: 4.0
    },
    recommendation: {
        confidenceThreshold: 70,
        profitTargets: { conservative: 0.02, moderate: 0.035, aggressive: 0.05 }
    }
};

async function performAdvancedAnalysis(file) {
    if (config.debug) {
        console.clear();
        console.log('🚀 PROFESSIONAL ANALYSIS ENGINE v6.0 STARTED');
    }

    const startTime = Date.now();
    const progressFill = document.getElementById('progressFill');
    const steps = {
        step1: document.getElementById('step1'),
        step2: document.getElementById('step2'),
        step3: document.getElementById('step3'),
        step4: document.getElementById('step4'),
    };

    try {
        document.getElementById('analysisArea').style.display = 'block';
        document.getElementById('resultsArea').style.display = 'none';
        Object.values(steps).forEach(step => step?.classList.remove('active'));

        if (progressFill) progressFill.style.width = '15%';
        steps.step1?.classList.add('active');
        const [imageData, img] = await loadImageData(file);

        if (progressFill) progressFill.style.width = '35%';
        steps.step2?.classList.add('active');
        const candleAnalysis = await analyzeProfessionalCandlesticks(imageData);

        if (progressFill) progressFill.style.width = '65%';
        steps.step3?.classList.add('active');
        const technicalAnalysis = await performTechnicalAnalysis(candleAnalysis.candles, imageData);

        if (progressFill) progressFill.style.width = '90%';
        steps.step4?.classList.add('active');
        const recommendation = await generateProfessionalRecommendation(candleAnalysis, technicalAnalysis);

        if (progressFill) progressFill.style.width = '100%';
        const analysisTime = ((Date.now() - startTime) / 1000).toFixed(2);

        setTimeout(() => {
            displayProfessionalResults(recommendation, candleAnalysis, technicalAnalysis, analysisTime, img);
        }, 800);

    } catch (error) {
        console.error('❌ ANALYSIS FAILED:', error);
        showError(`Analysis Error: ${error.message}`);
        resetAnalyzer();
    } finally {
        analysisInProgress = false;
    }
}

function loadImageData(file) {
    return new Promise((resolve, reject) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const img = new Image();
        
        img.onload = () => {
            const maxWidth = 1200, maxHeight = 800;
            let { width, height } = img;
            
            if (width > maxWidth || height > maxHeight) {
                const ratio = Math.min(maxWidth / width, maxHeight / height);
                width *= ratio; height *= ratio;
            }
            
            canvas.width = width; canvas.height = height;
            ctx.drawImage(img, 0, 0, width, height);
            
            try {
                const imageData = ctx.getImageData(0, 0, width, height);
                resolve([imageData, img]);
            } catch (e) {
                reject(new Error('Failed to read image data'));
            }
        };
        
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = URL.createObjectURL(file);
    });
}

async function analyzeProfessionalCandlesticks(imageData) {
    const { data: pixels, width, height } = imageData;
    const cfg = config.candles;
    const chartAreaHeight = height * cfg.chartAreaRatio;

    // Enhanced candle detection
    let candles = [];
    let currentCandle = null;
    
    for (let x = width - 1; x > 0; x--) {
        let isCandleColumn = false;
        for (let y = 0; y < chartAreaHeight; y++) {
            const i = (y * width + x) * 4;
            if (cfg.greenCandle(pixels[i], pixels[i + 1], pixels[i + 2]) || cfg.redCandle(pixels[i], pixels[i + 1], pixels[i + 2])) {
                isCandleColumn = true;
                break;
            }
        }

        if (isCandleColumn) {
            if (!currentCandle) currentCandle = { x_end: x, x_start: x };
            currentCandle.x_start = x;
        } else {
            if (currentCandle && (currentCandle.x_end - currentCandle.x_start) >= cfg.minWidth) {
                candles.push(currentCandle);
                if (candles.length >= cfg.scanCount) break;
            }
            currentCandle = null;
        }
    }

    if (candles.length === 0) {
        throw new Error("No candles detected in chart image");
    }

    // Process each candle with enhanced statistics
    for (const candle of candles) {
        const midX = Math.round((candle.x_start + candle.x_end) / 2);
        let high = height, low = 0, bodyHigh = height, bodyLow = 0;
        let greenPixels = 0, redPixels = 0;

        // Find candle boundaries
        for (let y = 0; y < chartAreaHeight; y++) {
            const i = (y * width + midX) * 4;
            if (cfg.greenCandle(pixels[i], pixels[i + 1], pixels[i + 2]) || cfg.redCandle(pixels[i], pixels[i + 1], pixels[i + 2])) {
                if (high === height) high = y;
                low = y;
            }
        }

        // Determine candle color
        for (let y = high; y <= low; y++) {
            const i = (y * width + midX) * 4;
            if (cfg.greenCandle(pixels[i], pixels[i + 1], pixels[i + 2])) greenPixels++;
            if (cfg.redCandle(pixels[i], pixels[i + 1], pixels[i + 2])) redPixels++;
        }

        candle.isGreen = greenPixels > redPixels;
        candle.isRed = !candle.isGreen;

        // Find body boundaries
        let inBody = false;
        for (let y = high; y <= low; y++) {
            const i = (y * width + midX) * 4;
            const isColorMatch = (candle.isGreen && cfg.greenCandle(pixels[i], pixels[i + 1], pixels[i + 2])) || 
                                (candle.isRed && cfg.redCandle(pixels[i], pixels[i + 1], pixels[i + 2]));
            if (isColorMatch) {
                if (!inBody) bodyHigh = y;
                bodyLow = y;
                inBody = true;
            }
        }

        // Calculate candle properties
        candle.high = high;
        candle.low = low;
        candle.totalHeight = low - high;
        candle.bodyTop = bodyHigh;
        candle.bodyBottom = bodyLow;
        candle.open = candle.isGreen ? bodyLow : bodyHigh;
        candle.close = candle.isGreen ? bodyHigh : bodyLow;
        candle.bodyHeight = Math.abs(candle.close - candle.open);
        candle.upperWick = (candle.isGreen ? candle.close : candle.open) - candle.high;
        candle.lowerWick = candle.low - (candle.isGreen ? candle.open : candle.close);
        candle.bodyRatio = candle.bodyHeight / candle.totalHeight;
        candle.upperWickRatio = candle.upperWick / candle.totalHeight;
        candle.lowerWickRatio = candle.lowerWick / candle.totalHeight;
    }

    candles.reverse();
    const validCandles = candles.filter(c => c.totalHeight > 0);
    
    // Professional pattern detection
    const patterns = detectAllCandlestickPatterns(validCandles);
    
    return {
        candles: validCandles,
        patterns: patterns,
        mainPattern: patterns[0] || { name: 'No Pattern', signal: 'HOLD', strength: 0 }
    };
}


function detectAllCandlestickPatterns(candles) {
    if (candles.length < 3) return [];
    
    const patterns = [];
    const len = candles.length;
    
    // Get recent candles for analysis
    const c0 = candles[len - 1]; // Latest
    const c1 = candles[len - 2]; // Previous
    const c2 = candles[len - 3]; // Two back
    
    // Single Candle Patterns
    if (c0.bodyRatio < 0.1) {
        patterns.push({ name: 'Doji', signal: 'HOLD', strength: 0.6, description: 'Market Indecision' });
    }
    
    if (c0.lowerWickRatio > 0.6 && c0.upperWickRatio < 0.1) {
        patterns.push({ name: 'Hammer', signal: 'BUY', strength: 0.8, description: 'Bullish Reversal' });
    }
    
    if (c0.upperWickRatio > 0.6 && c0.lowerWickRatio < 0.1) {
        patterns.push({ name: 'Shooting Star', signal: 'SELL', strength: 0.8, description: 'Bearish Reversal' });
    }
    
    if (c0.bodyRatio > 0.8) {
        patterns.push({ 
            name: c0.isGreen ? 'Bullish Marubozu' : 'Bearish Marubozu', 
            signal: c0.isGreen ? 'BUY' : 'SELL', 
            strength: 0.7, 
            description: 'Strong Trend Continuation' 
        });
    }
    
    // Two Candle Patterns
    if (c0.isGreen && c1.isRed && c0.close > c1.open && c0.open < c1.close) {
        patterns.push({ name: 'Bullish Engulfing', signal: 'BUY', strength: 0.9, description: 'Strong Bullish Reversal' });
    }
    
    if (c0.isRed && c1.isGreen && c0.close < c1.open && c0.open > c1.close) {
        patterns.push({ name: 'Bearish Engulfing', signal: 'SELL', strength: 0.9, description: 'Strong Bearish Reversal' });
    }
    
    if (c1.isRed && c0.isGreen && c0.open < c1.close && c0.close > (c1.open + c1.close) / 2) {
        patterns.push({ name: 'Piercing Line', signal: 'BUY', strength: 0.75, description: 'Bullish Reversal' });
    }
    
    if (c1.isGreen && c0.isRed && c0.open > c1.close && c0.close < (c1.open + c1.close) / 2) {
        patterns.push({ name: 'Dark Cloud Cover', signal: 'SELL', strength: 0.75, description: 'Bearish Reversal' });
    }
    
    if (c1.bodyHeight > c0.bodyHeight * 2 && 
        ((c1.isGreen && c0.isGreen && c0.open > c1.close && c0.close < c1.close) ||
         (c1.isRed && c0.isRed && c0.open < c1.close && c0.close > c1.close))) {
        patterns.push({ 
            name: c1.isGreen ? 'Bullish Harami' : 'Bearish Harami', 
            signal: c1.isGreen ? 'SELL' : 'BUY', 
            strength: 0.7, 
            description: 'Trend Reversal Signal' 
        });
    }
    
    // Three Candle Patterns  
    if (candles.length >= 3) {
        if (c2.isRed && c1.bodyRatio < 0.3 && c0.isGreen && c0.close > c2.open) {
            patterns.push({ name: 'Morning Star', signal: 'BUY', strength: 0.95, description: 'Powerful Bullish Reversal' });
        }
        
        if (c2.isGreen && c1.bodyRatio < 0.3 && c0.isRed && c0.close < c2.open) {
            patterns.push({ name: 'Evening Star', signal: 'SELL', strength: 0.95, description: 'Powerful Bearish Reversal' });
        }
        
        // Check for three consecutive candles
        if (candles.length >= 5) {
            const c3 = candles[len - 4];
            const c4 = candles[len - 5];
            
            if (c4.isGreen && c3.isGreen && c2.isGreen && 
                c3.close > c4.close && c2.close > c3.close) {
                patterns.push({ name: 'Three White Soldiers', signal: 'BUY', strength: 0.85, description: 'Strong Bullish Trend' });
            }
            
            if (c4.isRed && c3.isRed && c2.isRed && 
                c3.close < c4.close && c2.close < c3.close) {
                patterns.push({ name: 'Three Black Crows', signal: 'SELL', strength: 0.85, description: 'Strong Bearish Trend' });
            }
        }
    }
    
    // Sort by strength (highest first)
    return patterns.sort((a, b) => b.strength - a.strength);
}

async function performTechnicalAnalysis(candles, imageData) {
    const { height } = imageData;
    
    // Advanced Support/Resistance Analysis
    const srAnalysis = analyzeSupportResistance(candles, height);
    
    // Donchian Channels Analysis
    const donchianAnalysis = analyzeDonchianChannels(candles);
    
    return {
        supportResistance: srAnalysis,
        donchianChannels: donchianAnalysis,
        combinedSignal: combineTechnicalSignals(srAnalysis, donchianAnalysis)
    };
}

function analyzeSupportResistance(candles, imageHeight) {
    if (candles.length < 5) {
        return { supports: [], resistances: [], signal: 'HOLD', strength: 0 };
    }

    const cfg = config.supportResistance;
    const points = [];
    
    // Collect all highs and lows
    candles.forEach((c, i) => {
        points.push({ y: c.high, type: 'resistance', index: i });
        points.push({ y: c.low, type: 'support', index: i });
    });
    
    points.sort((a, b) => a.y - b.y);
    
    // Cluster nearby levels
    const levels = [];
    let currentLevel = { sum: points[0].y, touches: 1, values: [points[0].y], type: points[0].type };
    
    for (let i = 1; i < points.length; i++) {
        const distance = points[i].y - currentLevel.values[currentLevel.values.length - 1];
        
        if (distance < imageHeight * cfg.clusterTolerance) {
            currentLevel.sum += points[i].y;
            currentLevel.touches++;
            currentLevel.values.push(points[i].y);
        } else {
            if (currentLevel.touches >= cfg.minTouches) {
                levels.push({
                    level: Math.round(currentLevel.sum / currentLevel.touches),
                    touches: currentLevel.touches,
                    strength: Math.min(currentLevel.touches / 5, 1)
                });
            }
            currentLevel = { sum: points[i].y, touches: 1, values: [points[i].y], type: points[i].type };
        }
    }
    
    if (currentLevel.touches >= cfg.minTouches) {
        levels.push({
            level: Math.round(currentLevel.sum / currentLevel.touches),
            touches: currentLevel.touches,
            strength: Math.min(currentLevel.touches / 5, 1)
        });
    }
    
    const lastCandle = candles[candles.length - 1];
    const currentPrice = lastCandle.close;
    
    const supports = levels.filter(l => l.level > currentPrice).sort((a, b) => a.level - b.level);
    const resistances = levels.filter(l => l.level < currentPrice).sort((a, b) => b.level - a.level);
    
    let signal = 'HOLD', strength = 0;
    const nearestSupport = supports[0];
    const nearestResistance = resistances[0];
    
    if (nearestResistance && Math.abs(currentPrice - nearestResistance.level) < imageHeight * cfg.zoneProximity) {
        signal = 'SELL'; strength = nearestResistance.strength;
    } else if (nearestSupport && Math.abs(currentPrice - nearestSupport.level) < imageHeight * cfg.zoneProximity) {
        signal = 'BUY'; strength = nearestSupport.strength;
    }
    
    return { supports, resistances, signal, strength, levels };
}

function analyzeDonchianChannels(candles) {
    if (candles.length < 20) return { signal: 'HOLD', strength: 0, position: 'middle' };
    
    const periods = config.donchian.periods;
    const results = [];
    
    periods.forEach(period => {
        if (candles.length >= period) {
            const recentCandles = candles.slice(-period);
            const highest = Math.max(...recentCandles.map(c => c.high));
            const lowest = Math.min(...recentCandles.map(c => c.low));
            const middle = (highest + lowest) / 2;
            
            const currentPrice = candles[candles.length - 1].close;
            let signal = 'HOLD', strength = 0, position = 'middle';
            
            if (currentPrice > highest * (1 - config.donchian.breakoutThreshold)) {
                signal = 'BUY'; strength = 0.8; position = 'upper_breakout';
            } else if (currentPrice < lowest * (1 + config.donchian.breakoutThreshold)) {
                signal = 'SELL'; strength = 0.8; position = 'lower_breakout';
            }
            
            results.push({ period, highest, lowest, middle, signal, strength, position });
        }
    });
    
    const strongestSignal = results.reduce((best, current) => 
        current.strength > best.strength ? current : best, 
        { signal: 'HOLD', strength: 0 }
    );
    
    return {
        signal: strongestSignal.signal,
        strength: strongestSignal.strength,
        position: strongestSignal.position,
        allPeriods: results
    };
}

function combineTechnicalSignals(srAnalysis, donchianAnalysis) {
    const signals = [
        { signal: srAnalysis.signal, strength: srAnalysis.strength },
        { signal: donchianAnalysis.signal, strength: donchianAnalysis.strength }
    ];
    
    let buyScore = 0, sellScore = 0;
    signals.forEach(s => {
        if (s.signal === 'BUY') buyScore += s.strength;
        if (s.signal === 'SELL') sellScore += s.strength;
    });
    
    const totalScore = buyScore + sellScore;
    if (totalScore === 0) return { signal: 'HOLD', confidence: 0 };
    
    return buyScore > sellScore ? 
        { signal: 'BUY', confidence: (buyScore / totalScore) * 100 } :
        { signal: 'SELL', confidence: (sellScore / totalScore) * 100 };
}


async function generateProfessionalRecommendation(candleAnalysis, technicalAnalysis) {
    let buyScore = 0, sellScore = 0;
    const summary = [];
    
    // Score candlestick patterns
    candleAnalysis.patterns.forEach(pattern => {
        const score = config.scores[pattern.name.replace(/\s/g, '')] || 2.0;
        if (pattern.signal === 'BUY') {
            buyScore += score * pattern.strength;
            summary.push({ 
                type: 'bullish', 
                text: `🕯️ ${pattern.name}: ${pattern.description} (+${(score * pattern.strength).toFixed(1)})`,
                impact: score * pattern.strength
            });
        } else if (pattern.signal === 'SELL') {
            sellScore += score * pattern.strength;
            summary.push({ 
                type: 'bearish', 
                text: `🕯️ ${pattern.name}: ${pattern.description} (+${(score * pattern.strength).toFixed(1)})`,
                impact: score * pattern.strength
            });
        }
    });
    
    // Score technical analysis
    const srSignal = technicalAnalysis.supportResistance;
    if (srSignal.signal === 'BUY') {
        const score = config.scores.strongSupport * srSignal.strength;
        buyScore += score;
        summary.push({ 
            type: 'bullish', 
            text: `📈 Strong Support Level Detected (+${score.toFixed(1)})`,
            impact: score
        });
    } else if (srSignal.signal === 'SELL') {
        const score = config.scores.strongResistance * srSignal.strength;
        sellScore += score;
        summary.push({ 
            type: 'bearish', 
            text: `📉 Strong Resistance Level Detected (+${score.toFixed(1)})`,
            impact: score
        });
    }
    
    // Score Donchian Channels
    const donchianSignal = technicalAnalysis.donchianChannels;
    if (donchianSignal.signal === 'BUY') {
        const score = config.scores.upperBreakout * donchianSignal.strength;
        buyScore += score;
        summary.push({ 
            type: 'bullish', 
            text: `🚀 Donchian Upper Breakout Detected (+${score.toFixed(1)})`,
            impact: score
        });
    } else if (donchianSignal.signal === 'SELL') {
        const score = config.scores.lowerBreakout * donchianSignal.strength;
        sellScore += score;
        summary.push({ 
            type: 'bearish', 
            text: `📉 Donchian Lower Breakout Detected (+${score.toFixed(1)})`,
            impact: score
        });
    }
    
    // Calculate final recommendation
    const totalScore = buyScore + sellScore;
    const scoreDifference = Math.abs(buyScore - sellScore);
    
    let action, confidence, profitTarget, riskLevel, color;
    
    if (totalScore === 0 || scoreDifference < 2.0) {
        action = 'WAIT';
        confidence = 45;
        profitTarget = 0;
        riskLevel = 0;
        color = 'var(--text-muted)';
    } else {
        const rawConfidence = 50 + (scoreDifference / totalScore) * 50;
        confidence = Math.min(98, Math.round(rawConfidence));
        
        if (buyScore > sellScore) {
            action = 'BUY';
            color = 'var(--success-green)';
            
            // Calculate profit targets based on confidence
            if (confidence >= 85) {
                profitTarget = config.recommendation.profitTargets.aggressive;
                riskLevel = 0.02; // 2%
            } else if (confidence >= 75) {
                profitTarget = config.recommendation.profitTargets.moderate;
                riskLevel = 0.015; // 1.5%
            } else {
                profitTarget = config.recommendation.profitTargets.conservative;
                riskLevel = 0.01; // 1%
            }
        } else {
            action = 'SELL';
            color = 'var(--danger-red)';
            
            // Calculate profit targets for short positions
            if (confidence >= 85) {
                profitTarget = config.recommendation.profitTargets.aggressive;
                riskLevel = 0.02;
            } else if (confidence >= 75) {
                profitTarget = config.recommendation.profitTargets.moderate;
                riskLevel = 0.015;
            } else {
                profitTarget = config.recommendation.profitTargets.conservative;
                riskLevel = 0.01;
            }
        }
    }
    
    // Apply 70% confidence threshold as requested
    if (confidence < config.recommendation.confidenceThreshold) {
        action = 'WAIT';
        profitTarget = 0;
        summary.push({ 
            type: 'neutral', 
            text: `⚠️ Confidence below 70% threshold - Recommendation: WAIT`,
            impact: 0
        });
    }
    
    return {
        action,
        confidence,
        profitTarget: Math.round(profitTarget * 100 * 10) / 10, // Convert to percentage with 1 decimal
        riskLevel: Math.round(riskLevel * 100 * 10) / 10,
        color,
        summary: summary.sort((a, b) => b.impact - a.impact).slice(0, 5), // Top 5 factors
        scores: { buy: buyScore.toFixed(1), sell: sellScore.toFixed(1) }
    };
}

function displayProfessionalResults(recommendation, candleAnalysis, technicalAnalysis, analysisTime, img) {
    document.getElementById('analysisArea').style.display = 'none';
    document.getElementById('resultsArea').style.display = 'block';
    
    const el = (id) => document.getElementById(id);
    
    // Enhanced visual analysis with S/R and Donchian overlay
    const canvas = el('visualAnalysisCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    
    // Draw Support/Resistance levels
    ctx.lineWidth = 2;
    ctx.font = "14px Orbitron";
    ctx.textBaseline = 'bottom';
    
    const srAnalysis = technicalAnalysis.supportResistance;
    
    // Draw resistance levels
    if (srAnalysis.resistances && srAnalysis.resistances.length > 0) {
        srAnalysis.resistances.slice(0, 3).forEach((level, i) => {
            ctx.strokeStyle = `rgba(239, 68, 68, ${0.8 - i * 0.2})`;
            ctx.fillStyle = `rgba(239, 68, 68, ${0.9 - i * 0.1})`;
            ctx.textAlign = "left";
            ctx.beginPath();
            ctx.moveTo(0, level.level);
            ctx.lineTo(canvas.width, level.level);
            ctx.stroke();
            ctx.fillText(`Resistance ${level.touches} touches`, 5, level.level - 5);
        });
    }
    
    // Draw support levels
    if (srAnalysis.supports && srAnalysis.supports.length > 0) {
        srAnalysis.supports.slice(0, 3).forEach((level, i) => {
            ctx.strokeStyle = `rgba(34, 197, 94, ${0.8 - i * 0.2})`;
            ctx.fillStyle = `rgba(34, 197, 94, ${0.9 - i * 0.1})`;
            ctx.textAlign = "left";
            ctx.beginPath();
            ctx.moveTo(0, level.level);
            ctx.lineTo(canvas.width, level.level);
            ctx.stroke();
            ctx.fillText(`Support ${level.touches} touches`, 5, level.level + 15);
        });
    }
    
    // Draw Donchian Channels if available
    const donchianData = technicalAnalysis.donchianChannels.allPeriods;
    if (donchianData && donchianData.length > 0) {
        const primary = donchianData[0]; // Use primary period
        
        // Upper channel
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.6)';
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(0, primary.highest);
        ctx.lineTo(canvas.width, primary.highest);
        ctx.stroke();
        
        // Lower channel
        ctx.beginPath();
        ctx.moveTo(0, primary.lowest);
        ctx.lineTo(canvas.width, primary.lowest);
        ctx.stroke();
        
        // Middle line
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
        ctx.beginPath();
        ctx.moveTo(0, primary.middle);
        ctx.lineTo(canvas.width, primary.middle);
        ctx.stroke();
        
        ctx.setLineDash([]); // Reset line dash
        
        // Labels
        ctx.fillStyle = 'rgba(139, 92, 246, 1)';
        ctx.fillText(`Donchian ${primary.period}`, canvas.width - 120, primary.highest - 5);
    }
    
    // Display recommendation with professional formatting
    const actionText = recommendation.action === 'BUY' ? '🔵 BUY' : 
                      recommendation.action === 'SELL' ? '🔴 SELL' : '⏸️ WAIT';
    
    el('recommendation').textContent = actionText;
    el('recommendation').style.color = recommendation.color;
    el('confidence').textContent = `Confidence: ${recommendation.confidence}%`;
    
    // Enhanced strength display with profit targets
    if (recommendation.action !== 'WAIT' && recommendation.profitTarget > 0) {
        el('strength').innerHTML = `
            <div>Expected Profit: <span style="color: var(--success-green);">${recommendation.profitTarget}%</span></div>
            <div>Risk Level: <span style="color: var(--danger-red);">${recommendation.riskLevel}%</span></div>
        `;
    } else {
        el('strength').textContent = 'Market conditions unclear - Wait for better setup';
    }
    
    // Pattern analysis display
    const mainPattern = candleAnalysis.patterns[0];
    el('candlePattern').textContent = mainPattern ? mainPattern.name : 'No Significant Pattern';
    
    // Technical analysis display
    const srText = srAnalysis.signal === 'HOLD' ? 
        'Price between support and resistance' :
        `Price near ${srAnalysis.signal === 'BUY' ? 'support' : 'resistance'} level`;
    el('srValue').textContent = srText;
    
    // Professional summary
    const summaryList = el('analysisSummary');
    summaryList.innerHTML = '';
    
    if (recommendation.summary.length > 0) {
        recommendation.summary.forEach(item => {
            const li = document.createElement('li');
            li.className = item.type;
            li.innerHTML = item.text;
            summaryList.appendChild(li);
        });
    } else {
        const li = document.createElement('li');
        li.className = 'neutral';
        li.innerHTML = '🔍 No strong signals detected - Market consolidation phase';
        summaryList.appendChild(li);
    }
    
    // Add analysis metrics
    const metricsLi = document.createElement('li');
    metricsLi.className = 'neutral';
    metricsLi.innerHTML = `⏱️ Analysis: ${analysisTime}s | Patterns: ${candleAnalysis.patterns.length} | Scores: Buy(${recommendation.scores.buy}) Sell(${recommendation.scores.sell})`;
    summaryList.appendChild(metricsLi);
    
    if (config.debug) {
        console.log('🏆 PROFESSIONAL ANALYSIS COMPLETE');
        console.log('Final Recommendation:', recommendation);
        console.log('Candlestick Analysis:', candleAnalysis);
        console.log('Technical Analysis:', technicalAnalysis);
    }
    
    startResultsCountdown();
}

function startResultsCountdown() {
    let countdown = 5; // Countdown set to 5 seconds as requested
    const resultsArea = document.getElementById('resultsArea');
    if (!resultsArea) return;

    const oldCountdown = document.querySelector('.countdown-overlay');
    if (oldCountdown) oldCountdown.remove();

    const countdownOverlay = document.createElement('div');
    countdownOverlay.className = 'countdown-overlay';
    countdownOverlay.innerHTML = `
        <div class="countdown-text">
            <div>Analysis will reset in</div>
            <div class="countdown-number" id="countdownNumber">${countdown}</div>
            <div>ثوانٍ</div>
        </div>
    `;
    setTimeout(() => {
        resultsArea.style.position = 'relative';
        resultsArea.appendChild(countdownOverlay);
        const countdownInterval = setInterval(() => {
            countdown--;
            const countdownNumberEl = document.getElementById('countdownNumber');
            if (countdownNumberEl) countdownNumberEl.textContent = countdown;
            if (countdown <= 0) {
                clearInterval(countdownInterval);
                resultsArea.classList.add('fade-out');
                setTimeout(() => {
                    resetAnalyzer();
                    clearImageData();
                }, 1000);
            }
        }, 1000);
    }, 1000);
}

if (typeof window !== 'undefined') {
    window.performAdvancedAnalysis = performAdvancedAnalysis;
}