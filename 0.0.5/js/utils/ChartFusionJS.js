class ChartFusionJS {
    constructor(canvasId, options = {}) {
        this.canvas = typeof canvasId === 'string' ? document.getElementById(canvasId) : canvasId;
        if (!this.canvas) {
            throw new Error(`Canvas element with id "${canvasId}" not found`);
        }

        this.ctx = this.canvas.getContext('2d');
        this.options = this._mergeOptions(this._getDefaultOptions(), options);
        this.data = null;
        this.chartType = null;
        this.animationFrame = null;
        this.isAnimating = false;
        this.animationProgress = 0;
        this.hoveredElement = null;
        this.selectedElement = null;
        this.tooltip = null;
        this.legend = null;
        this.chartArea = {};
        this.scales = {};
        this.gradients = {};
        this.patterns = {};
        this.plugins = [];
        this.events = {};
        this.dataPoints = [];
        this.cachedData = null;
        this.renderCount = 0;
        this.pixelRatio = window.devicePixelRatio || 1;
        this.legendItems = [];
        this.hoveredElements = [];
        this.stackedData = {};

        this._setupCanvas();
        this._bindEvents();
        this._initializePlugins();
    }

    _getDefaultOptions() {
        return {
            responsive: true,
            maintainAspectRatio: true,
            aspectRatio: 2,
            resizeDelay: 0,
            devicePixelRatio: this.pixelRatio,

            animation: {
                duration: 1000,
                easing: 'easeOutQuart',
                delay: 0,
                loop: false,
                animateRotate: true,
                animateScale: true,
                onProgress: null,
                onComplete: null
            },

            layout: {
                padding: {
                    top: 20,
                    right: 20,
                    bottom: 20,
                    left: 20
                },
                autoPadding: true
            },

            title: {
                display: false,
                text: '',
                position: 'top',
                align: 'center',
                font: {
                    family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",
                    size: 16,
                    style: 'bold',
                    weight: 'bold',
                    lineHeight: 1.2
                },
                color: '#666',
                padding: {
                    top: 10,
                    bottom: 10
                }
            },

            subtitle: {
                display: false,
                text: '',
                position: 'top',
                align: 'center',
                font: {
                    family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",
                    size: 12,
                    style: 'normal',
                    weight: 'normal',
                    lineHeight: 1.2
                },
                color: '#999',
                padding: {
                    top: 5,
                    bottom: 5
                }
            },

            legend: {
                display: true,
                position: 'top',
                align: 'center',
                maxHeight: null,
                maxWidth: null,
                fullSize: true,
                reverse: false,
                labels: {
                    boxWidth: 40,
                    boxHeight: 12,
                    color: '#666',
                    font: {
                        family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",
                        size: 12,
                        style: 'normal',
                        weight: 'normal',
                        lineHeight: 1.2
                    },
                    padding: 10,
                    generateLabels: null,
                    filter: null,
                    sort: null,
                    pointStyle: 'rect',
                    textAlign: 'center',
                    usePointStyle: false
                },
                onClick: null,
                onHover: null,
                onLeave: null
            },

            tooltip: {
                enabled: true,
                mode: 'nearest',
                intersect: true,
                position: 'average',
                showAllDatasets: false,
                backgroundColor: 'rgba(0,0,0,0.8)',
                titleColor: '#fff',
                titleFont: {
                    family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",
                    size: 12,
                    style: 'bold',
                    weight: 'bold',
                    lineHeight: 1.2
                },
                titleAlign: 'left',
                titleSpacing: 2,
                titleMarginBottom: 6,
                bodyColor: '#fff',
                bodyFont: {
                    family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",
                    size: 12,
                    style: 'normal',
                    weight: 'normal',
                    lineHeight: 1.2
                },
                bodyAlign: 'left',
                bodySpacing: 2,
                footerColor: '#fff',
                footerFont: {
                    family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",
                    size: 12,
                    style: 'bold',
                    weight: 'bold',
                    lineHeight: 1.2
                },
                footerAlign: 'left',
                footerSpacing: 2,
                footerMarginTop: 6,
                padding: {
                    top: 6,
                    right: 6,
                    bottom: 6,
                    left: 6
                },
                caretPadding: 2,
                caretSize: 5,
                cornerRadius: 6,
                multiKeyBackground: '#fff',
                displayColors: true,
                boxWidth: 12,
                boxHeight: 12,
                boxPadding: 1,
                usePointStyle: false,
                borderColor: 'rgba(0,0,0,0)',
                borderWidth: 0,
                rtl: false,
                textDirection: 'ltr',
                xAlign: 'auto',
                yAlign: 'auto',
                callbacks: {
                    beforeTitle: null,
                    title: null,
                    afterTitle: null,
                    beforeBody: null,
                    beforeLabel: null,
                    label: null,
                    afterLabel: null,
                    afterBody: null,
                    beforeFooter: null,
                    footer: null,
                    afterFooter: null,
                    labelColor: null,
                    labelTextColor: null,
                    labelPointStyle: null
                }
            },

            interaction: {
                mode: 'nearest',
                intersect: true,
                axis: 'x',
                includeInvisible: false
            },

            hover: {
                mode: 'nearest',
                intersect: true,
                animationDuration: 400,
                onHover: null
            },

            events: ['mousemove', 'mouseout', 'click', 'touchstart', 'touchmove'],

            onClick: null,
            onHover: null,
            onResize: null,

            plugins: {},

            elements: {
                point: {
                    radius: 3,
                    pointStyle: 'circle',
                    backgroundColor: 'rgba(0,0,0,0.1)',
                    borderWidth: 1,
                    borderColor: 'rgba(0,0,0,0.1)',
                    hitRadius: 1,
                    hoverRadius: 4,
                    hoverBorderWidth: 1
                },
                line: {
                    tension: 0,
                    backgroundColor: 'rgba(0,0,0,0.1)',
                    borderWidth: 3,
                    borderColor: 'rgba(0,0,0,0.1)',
                    borderCapStyle: 'butt',
                    borderDash: [],
                    borderDashOffset: 0,
                    borderJoinStyle: 'miter',
                    capBezierPoints: true,
                    fill: true,
                    stepped: false
                },
                bar: {
                    backgroundColor: 'rgba(0,0,0,0.1)',
                    borderWidth: 0,
                    borderColor: 'rgba(0,0,0,0.1)',
                    borderSkipped: 'start',
                    borderRadius: 0,
                    inflateAmount: 'auto',
                    pointStyle: 'circle'
                },
                arc: {
                    angle: undefined,
                    backgroundColor: 'rgba(0,0,0,0.1)',
                    borderAlign: 'center',
                    borderColor: '#fff',
                    borderWidth: 2,
                    circular: true
                }
            },

            scales: {
                x: {
                    type: 'category',
                    display: true,
                    position: 'bottom',
                    offset: true,
                    grid: {
                        display: true,
                        color: 'rgba(0,0,0,0.1)',
                        lineWidth: 1,
                        drawBorder: true,
                        drawOnChartArea: true,
                        drawTicks: true,
                        tickLength: 8,
                        offset: false,
                        borderDash: [],
                        borderDashOffset: 0,
                        borderWidth: 1,
                        borderColor: 'rgba(0,0,0,0.1)',
                        circular: false
                    },
                    title: {
                        display: false,
                        text: '',
                        padding: {
                            top: 4,
                            bottom: 4
                        },
                        color: '#666',
                        font: {
                            family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",
                            size: 12,
                            style: 'normal',
                            weight: 'normal',
                            lineHeight: 1.2
                        }
                    },
                    ticks: {
                        display: true,
                        color: '#666',
                        font: {
                            family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",
                            size: 12,
                            style: 'normal',
                            weight: 'normal',
                            lineHeight: 1.2
                        },
                        padding: 3,
                        maxRotation: 50,
                        minRotation: 0,
                        mirror: false,
                        textStrokeWidth: 0,
                        textStrokeColor: '',
                        z: 0,
                        callback: null,
                        autoSkip: true,
                        autoSkipPadding: 3,
                        labelOffset: 0,
                        minor: {},
                        major: {},
                        align: 'center',
                        crossAlign: 'near',
                        showLabelBackdrop: false,
                        backdropColor: 'rgba(255, 255, 255, 0.75)',
                        backdropPadding: 2
                    },
                    stacked: false,
                    beginAtZero: false,
                    bounds: 'ticks',
                    min: undefined,
                    max: undefined,
                    reverse: false,
                    weight: 0
                },
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    grid: {
                        display: true,
                        color: 'rgba(0,0,0,0.1)',
                        lineWidth: 1,
                        drawBorder: true,
                        drawOnChartArea: true,
                        drawTicks: true,
                        tickLength: 8,
                        offset: false,
                        borderDash: [],
                        borderDashOffset: 0,
                        borderWidth: 1,
                        borderColor: 'rgba(0,0,0,0.1)',
                        circular: false
                    },
                    title: {
                        display: false,
                        text: '',
                        padding: {
                            top: 4,
                            bottom: 4
                        },
                        color: '#666',
                        font: {
                            family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",
                            size: 12,
                            style: 'normal',
                            weight: 'normal',
                            lineHeight: 1.2
                        }
                    },
                    ticks: {
                        display: true,
                        color: '#666',
                        font: {
                            family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",
                            size: 12,
                            style: 'normal',
                            weight: 'normal',
                            lineHeight: 1.2
                        },
                        padding: 3,
                        maxRotation: 0,
                        minRotation: 0,
                        mirror: false,
                        textStrokeWidth: 0,
                        textStrokeColor: '',
                        z: 0,
                        callback: null,
                        autoSkip: true,
                        autoSkipPadding: 3,
                        labelOffset: 0,
                        minor: {},
                        major: {},
                        align: 'center',
                        crossAlign: 'near',
                        showLabelBackdrop: false,
                        backdropColor: 'rgba(255, 255, 255, 0.75)',
                        backdropPadding: 2,
                        precision: 0,
                        stepSize: null,
                        count: null,
                        maxTicksLimit: 11
                    },
                    stacked: false,
                    beginAtZero: true,
                    bounds: 'ticks',
                    min: undefined,
                    max: undefined,
                    reverse: false,
                    weight: 0,
                    grace: 0,
                    suggestedMin: undefined,
                    suggestedMax: undefined
                }
            },

            datasets: {
                bar: {
                    barPercentage: 0.9,
                    categoryPercentage: 0.8,
                    barThickness: undefined,
                    maxBarThickness: undefined,
                    minBarLength: 0,
                    grouped: true,
                    skipNull: false,
                    indexAxis: 'x',
                    clip: undefined
                },
                line: {
                    showLine: true,
                    spanGaps: false,
                    clip: undefined,
                    indexAxis: 'x'
                },
                pie: {
                    cutout: 0,
                    rotation: 0,
                    circumference: 360,
                    spacing: 0,
                    offset: 0,
                    clip: undefined
                },
                doughnut: {
                    cutout: '50%',
                    rotation: 0,
                    circumference: 360,
                    spacing: 0,
                    offset: 0,
                    clip: undefined
                },
                radar: {
                    spanGaps: false,
                    showLine: true,
                    clip: undefined
                },
                polarArea: {
                    rotation: 0,
                    circumference: 360,
                    startAngle: 0,
                    clip: undefined
                },
                scatter: {
                    showLine: false,
                    clip: undefined
                },
                bubble: {
                    clip: undefined
                }
            },

            parsing: {
                xAxisKey: 'x',
                yAxisKey: 'y'
            },

            backgroundColor: 'transparent',
            borderColor: 'transparent',
            borderWidth: 0,

            clip: true,
            skipNull: false,

            indexAxis: 'x'
        };
    }

    _mergeOptions(defaults, custom) {
        const merged = JSON.parse(JSON.stringify(defaults));
        return this._deepMerge(merged, custom);
    }

    _deepMerge(target, source) {
        for (const key in source) {
            if (source.hasOwnProperty(key)) {
                if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                    target[key] = target[key] || {};
                    this._deepMerge(target[key], source[key]);
                } else {
                    target[key] = source[key];
                }
            }
        }
        return target;
    }

    _setupCanvas() {
        const { width, height } = this.canvas.getBoundingClientRect();
        this.canvas.width = width * this.pixelRatio;
        this.canvas.height = height * this.pixelRatio;
        this.canvas.style.width = `${width}px`;
        this.canvas.style.height = `${height}px`;
        this.ctx.scale(this.pixelRatio, this.pixelRatio);

        if (this.options.responsive) {
            this._setupResizeObserver();
        }
    }

    _setupResizeObserver() {
        if (typeof ResizeObserver !== 'undefined') {
            this.resizeObserver = new ResizeObserver(() => {
                clearTimeout(this.resizeTimeout);
                this.resizeTimeout = setTimeout(() => {
                    this._handleResize();
                }, this.options.resizeDelay);
            });
            this.resizeObserver.observe(this.canvas.parentElement || this.canvas);
        } else {
            window.addEventListener('resize', () => {
                clearTimeout(this.resizeTimeout);
                this.resizeTimeout = setTimeout(() => {
                    this._handleResize();
                }, this.options.resizeDelay);
            });
        }
    }

    _handleResize() {
        this._setupCanvas();
        if (this.data && this.chartType) {
            this.render();
        }
        if (this.options.onResize) {
            this.options.onResize(this, { width: this.canvas.width, height: this.canvas.height });
        }
    }

    _bindEvents() {
        this.options.events.forEach(eventName => {
            this.canvas.addEventListener(eventName, (e) => this._handleEvent(e));
        });
    }

    _handleEvent(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        if (event.type === 'mousemove' || event.type === 'touchmove') {
            this._handleHover(x, y);
        } else if (event.type === 'click' || event.type === 'touchstart') {
            this._handleClick(x, y);
        } else if (event.type === 'mouseout') {
            this._handleMouseOut();
        }
    }

    _handleHover(x, y) {
        let elements = [];
        const interactionMode = this.options.interaction.mode;

        if (interactionMode === 'point') {
            const element = this._getElementAtEvent(x, y);
            elements = element ? [element] : [];
        } else if (interactionMode === 'nearest') {
            const element = this._getElementAtEvent(x, y);
            elements = element ? [element] : [];
        } else if (interactionMode === 'index') {
            elements = this._getElementsAtIndex(x, y);
        } else if (interactionMode === 'dataset') {
            elements = this._getElementsInDataset(x, y);
        } else if (interactionMode === 'x') {
            elements = this._getElementsAtX(x);
        } else if (interactionMode === 'y') {
            elements = this._getElementsAtY(y);
        }

        // NEW: If showAllDatasets is enabled, get all elements at the same index
        if (this.options.tooltip.showAllDatasets && elements.length > 0) {
            const firstElement = elements[0];
            elements = this._getElementsAtIndex(firstElement.x || x, firstElement.y || y);
        }

        const hoveredChanged = JSON.stringify(elements) !== JSON.stringify(this.hoveredElements || []);

        const legendItem = this._getLegendItemAtPosition(x, y);
        if (legendItem) {
            const legendIndex = legendItem.index;
            if (this.hoveredLegendIndex !== legendIndex) {
                this.hoveredLegendIndex = legendIndex;
                if (this.options.legend.onHover) {
                    this.options.legend.onHover(event, legendItem, this);
                }
                this.render();
            }
        } else if (this.hoveredLegendIndex !== undefined) {
            this.hoveredLegendIndex = undefined;
            if (this.options.legend.onLeave) {
                this.options.legend.onLeave(event, this);
            }
            if (hoveredChanged) {
                this.hoveredElements = elements;
                this.hoveredElement = elements[0] || null;

                if (this.options.hover.onHover) {
                    this.options.hover.onHover(event, elements, this);
                }

                if (this.options.onHover) {
                    this.options.onHover(event, elements, this);
                }

                this._updateTooltip(x, y, elements); // CHANGED: Pass all elements
                this.render();
            }
        } else if (hoveredChanged) {
            this.hoveredElements = elements;
            this.hoveredElement = elements[0] || null;

            if (this.options.hover.onHover) {
                this.options.hover.onHover(event, elements, this);
            }

            if (this.options.onHover) {
                this.options.onHover(event, elements, this);
            }

            this._updateTooltip(x, y, elements); // CHANGED: Pass all elements
            this.render();
        }
    }

    _handleClick(x, y) {
        const element = this._getElementAtEvent(x, y);
        this.selectedElement = element;

        if (this.options.onClick) {
            this.options.onClick(event, [element], this);
        }

        const legendItem = this._getLegendItemAtPosition(x, y);
        if (legendItem && this.options.legend.onClick) {
            this.options.legend.onClick(event, legendItem, this);
        }
    }

    _handleMouseOut() {
        this.hoveredElement = null;
        this.tooltip = null;
        this.render();
    }

    _getElementAtEvent(x, y) {
        if (!this.dataPoints || this.dataPoints.length === 0) return null;

        for (let i = this.dataPoints.length - 1; i >= 0; i--) {
            const point = this.dataPoints[i];
            if (this._isPointInElement(x, y, point)) {
                return point;
            }
        }

        return null;
    }

    _getElementsAtIndex(x, y) {
        const element = this._getElementAtEvent(x, y);
        if (!element) return [];

        return this.dataPoints.filter(p => p.index === element.index);
    }

    _getElementsInDataset(x, y) {
        const element = this._getElementAtEvent(x, y);
        if (!element) return [];

        return this.dataPoints.filter(p => p.datasetIndex === element.datasetIndex);
    }

    _getElementsAtX(x) {
        if (!this.dataPoints || this.dataPoints.length === 0) return [];

        const element = this._getElementAtEvent(x, this.chartArea.top + this.chartArea.height / 2);
        if (!element) return [];

        return this.dataPoints.filter(p => p.index === element.index);
    }

    _getElementsAtY(y) {
        if (!this.dataPoints || this.dataPoints.length === 0) return [];

        const element = this._getElementAtEvent(this.chartArea.left + this.chartArea.width / 2, y);
        if (!element) return [];

        return this.dataPoints.filter(p => p.datasetIndex === element.datasetIndex);
    }

    _isPointInElement(x, y, element) {
        if (!element) return false;

        switch (element.type) {
            case 'bar':
                // FIX: Make bars with zero height still hoverable (5px hitbox)
                const barHeight = Math.max(Math.abs(element.height), 5);
                const barY = element.height >= 0 ? element.y : element.y - barHeight;

                return x >= element.x && x <= element.x + element.width &&
                    y >= barY && y <= barY + barHeight;

            case 'point':
            case 'bubble':
                const distance = Math.sqrt(Math.pow(x - element.x, 2) + Math.pow(y - element.y, 2));
                // Increase hit radius for better hover detection
                const hitRadius = Math.max(element.radius || 5, 10);
                return distance <= hitRadius;

            case 'arc':
                return this._isPointInArc(x, y, element);

            default:
                return false;
        }
    }

    _isPointInArc(x, y, arc) {
        const dx = x - arc.x;
        const dy = y - arc.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);

        let normalizedAngle = angle;
        if (normalizedAngle < 0) normalizedAngle += 2 * Math.PI;

        let startAngle = arc.startAngle;
        let endAngle = arc.endAngle;

        if (startAngle < 0) startAngle += 2 * Math.PI;
        if (endAngle < 0) endAngle += 2 * Math.PI;

        const innerRadius = arc.innerRadius || 0;
        const outerRadius = arc.outerRadius || arc.radius;

        if (distance >= innerRadius && distance <= outerRadius) {
            if (startAngle <= endAngle) {
                return normalizedAngle >= startAngle && normalizedAngle <= endAngle;
            } else {
                return normalizedAngle >= startAngle || normalizedAngle <= endAngle;
            }
        }

        return false;
    }

    _updateTooltip(x, y, elements) {
        if (!this.options.tooltip.enabled) {
            this.tooltip = null;
            return;
        }

        // Handle both single element and array of elements
        if (!Array.isArray(elements)) {
            elements = elements ? [elements] : [];
        }

        if (elements.length === 0) {
            this.tooltip = null;
            return;
        }

        const callbacks = this.options.tooltip.callbacks;
        let title = '';
        let body = [];
        let footer = '';

        // Title
        if (callbacks.beforeTitle) {
            callbacks.beforeTitle(elements, this.data);
        }

        if (callbacks.title) {
            title = callbacks.title(elements, this.data);
        } else {
            title = elements[0].label || '';
        }

        if (callbacks.afterTitle) {
            callbacks.afterTitle(elements, this.data);
        }

        // Body
        if (callbacks.beforeBody) {
            callbacks.beforeBody(elements, this.data);
        }

        elements.forEach((el, idx) => {
            if (callbacks.beforeLabel) {
                callbacks.beforeLabel(el, this.data);
            }

            let labelText = '';
            if (callbacks.label) {
                labelText = callbacks.label(el, this.data);
            } else {
                // Default label formatting
                const value = el.value !== undefined ? el.value : 0;
                const datasetLabel = this.data.datasets && this.data.datasets[el.datasetIndex]
                    ? this.data.datasets[el.datasetIndex].label
                    : '';
                labelText = datasetLabel ? `${datasetLabel}: ${value}` : String(value);
            }
            body.push(labelText);

            if (callbacks.afterLabel) {
                callbacks.afterLabel(el, this.data);
            }
        });

        if (callbacks.afterBody) {
            callbacks.afterBody(elements, this.data);
        }

        // Footer
        if (callbacks.beforeFooter) {
            callbacks.beforeFooter(elements, this.data);
        }

        if (callbacks.footer) {
            footer = callbacks.footer(elements, this.data);
        }

        if (callbacks.afterFooter) {
            callbacks.afterFooter(elements, this.data);
        }

        this.tooltip = {
            x: x,
            y: y,
            elements: elements,
            title: title,
            body: body,
            footer: footer,
            labelColors: this._getTooltipLabelColors(elements),
            labelTextColors: this._getTooltipLabelTextColors(elements),
            labelPointStyles: this._getTooltipLabelPointStyles(elements)
        };
    }

    _getTooltipLabelColors(elements) {
        const callbacks = this.options.tooltip.callbacks;
        return elements.map(el => {
            if (callbacks.labelColor) {
                return callbacks.labelColor(el, this.options.tooltip, this.data);
            }
            return { borderColor: el.backgroundColor || '#000', backgroundColor: el.backgroundColor || '#000' };
        });
    }

    _getTooltipLabelTextColors(elements) {
        const callbacks = this.options.tooltip.callbacks;
        return elements.map(el => {
            if (callbacks.labelTextColor) {
                return callbacks.labelTextColor(el, this.options.tooltip, this.data);
            }
            return this.options.tooltip.bodyColor;
        });
    }

    _getTooltipLabelPointStyles(elements) {
        const callbacks = this.options.tooltip.callbacks;
        return elements.map(el => {
            if (callbacks.labelPointStyle) {
                return callbacks.labelPointStyle(el, this.options.tooltip, this.data);
            }
            return 'rect';
        });
    }

    _getLegendItemAtPosition(x, y) {
        for (let item of this.legendItems) {
            if (x >= item.x && x <= item.x + item.width &&
                y >= item.y && y <= item.y + item.height) {
                return item;
            }
        }
        return null;
    }

    _getLightenedColor(color) {
        if (typeof color !== 'string') return color;
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.fillStyle = color;
        return ctx.fillStyle;
    }

    _drawPointStyle(x, y, size, color, style) {
        this.ctx.save();
        this.ctx.fillStyle = color;
        this.ctx.strokeStyle = color;

        const radius = size / 2;

        switch (style) {
            case 'circle':
                this.ctx.beginPath();
                this.ctx.arc(x, y, radius, 0, Math.PI * 2);
                this.ctx.fill();
                break;
            case 'cross':
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.moveTo(x - radius, y);
                this.ctx.lineTo(x + radius, y);
                this.ctx.moveTo(x, y - radius);
                this.ctx.lineTo(x, y + radius);
                this.ctx.stroke();
                break;
            case 'crossRot':
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.moveTo(x - radius * 0.7, y - radius * 0.7);
                this.ctx.lineTo(x + radius * 0.7, y + radius * 0.7);
                this.ctx.moveTo(x - radius * 0.7, y + radius * 0.7);
                this.ctx.lineTo(x + radius * 0.7, y - radius * 0.7);
                this.ctx.stroke();
                break;
            case 'star':
                this.ctx.beginPath();
                for (let i = 0; i < 5; i++) {
                    const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
                    const px = x + radius * Math.cos(angle);
                    const py = y + radius * Math.sin(angle);
                    if (i === 0) this.ctx.moveTo(px, py);
                    else this.ctx.lineTo(px, py);
                }
                this.ctx.closePath();
                this.ctx.fill();
                break;
            case 'triangle':
                this.ctx.beginPath();
                this.ctx.moveTo(x, y - radius);
                this.ctx.lineTo(x + radius, y + radius);
                this.ctx.lineTo(x - radius, y + radius);
                this.ctx.closePath();
                this.ctx.fill();
                break;
            case 'rect':
            default:
                this.ctx.fillRect(x - radius, y - radius, size, size);
                break;
        }

        this.ctx.restore();
    }

    _initializePlugins() {
        if (!this.options.plugins) return;

        Object.keys(this.options.plugins).forEach(pluginName => {
            const pluginConfig = this.options.plugins[pluginName];
            if (pluginConfig && pluginConfig.enabled !== false) {
                this.registerPlugin(pluginName, pluginConfig);
            }
        });

        this._executePluginHook('afterInit', this);
    }

    registerPlugin(name, config) {
        this.plugins.push({ name, config });
    }

    _executePluginHook(hookName, ...args) {
        this.plugins.forEach(plugin => {
            if (plugin.config && plugin.config[hookName]) {
                plugin.config[hookName].apply(this, args);
            }
        });
    }

    _calculateChartArea() {
        let padding = { ... this.options.layout.padding };
        const width = this.canvas.width / this.pixelRatio;
        const height = this.canvas.height / this.pixelRatio;

        if (this.options.layout.autoPadding) {
            padding = this._calculateAutoPadding(padding);
        }

        let top = padding.top;
        let left = padding.left;
        let right = width - padding.right;
        let bottom = height - padding.bottom;

        // Add space for title
        if (this.options.title.display) {
            const titleHeight = this._calculateTitleHeight();
            top += titleHeight;
        }

        // Add space for subtitle
        if (this.options.subtitle.display) {
            const subtitleHeight = this._calculateSubtitleHeight();
            top += subtitleHeight;
        }

        // Add space for legend with proper calculations
        if (this.options.legend.display) {
            const legendSize = this._calculateLegendSize();
            const legendPadding = 15; // Add padding around legend

            switch (this.options.legend.position) {
                case 'top':
                    top += legendSize.height + legendPadding;
                    break;
                case 'bottom':
                    bottom -= legendSize.height + legendPadding;
                    break;
                case 'left':
                    left += legendSize.width + legendPadding;
                    break;
                case 'right':
                    right -= legendSize.width + legendPadding;
                    break;
            }
        }

        // Ensure minimum chart area
        const minChartArea = 100;
        if (right - left < minChartArea) {
            const centerX = (left + right) / 2;
            left = centerX - minChartArea / 2;
            right = centerX + minChartArea / 2;
        }

        if (bottom - top < minChartArea) {
            const centerY = (top + bottom) / 2;
            top = centerY - minChartArea / 2;
            bottom = centerY + minChartArea / 2;
        }

        this.chartArea = {
            top: Math.max(top, 10),
            left: Math.max(left, 10),
            right: Math.min(right, width - 10),
            bottom: Math.min(bottom, height - 10),
            width: Math.max(0, right - left),
            height: Math.max(0, bottom - top)
        };

        return this.chartArea;
    }

    _calculateAutoPadding(basePadding) {
        const padding = { ...basePadding };
        const ctx = this.ctx;

        // Return base padding if no data is available
        if (!this.data || !this.data.datasets) return padding;

        const xScale = this.options.scales.x;
        const yScale = this.options.scales.y;

        if (yScale.display && yScale.ticks.display) {
            ctx.font = this._getFontString(yScale.ticks.font);

            let maxWidth = 0;
            const scale = this._getScale('y');

            scale.ticks.forEach(tick => {
                const label = yScale.ticks.callback
                    ? yScale.ticks.callback(tick, 0, scale.ticks)
                    : (yScale.ticks.precision !== undefined ? tick.toFixed(yScale.ticks.precision) : tick);

                const metrics = ctx.measureText(String(label));
                maxWidth = Math.max(maxWidth, metrics.width);
            });

            const yAxisWidth = maxWidth + yScale.ticks.padding + yScale.grid.tickLength + 10;
            padding.left = Math.max(padding.left, yAxisWidth);
        }

        if (yScale.title.display) {
            const titleHeight = yScale.title.font.size + yScale.title.padding.top + yScale.title.padding.bottom;
            padding.left = Math.max(padding.left, titleHeight + 10);
        }

        if (xScale.display && xScale.ticks.display) {
            ctx.font = this._getFontString(xScale.ticks.font);

            const labels = this.data.labels || [];
            const maxRotation = xScale.ticks.maxRotation || 0;
            const minRotation = xScale.ticks.minRotation || 0;

            let rotation = minRotation;
            let maxHeight = xScale.ticks.font.size;

            if (maxRotation !== 0 && labels.length > 0) {
                // Calculate if rotation is needed
                let maxLabelWidth = 0;
                labels.forEach(label => {
                    const metrics = ctx.measureText(String(label));
                    maxLabelWidth = Math.max(maxLabelWidth, metrics.width);
                });

                const availableWidth = this.canvas.width / this.pixelRatio / Math.max(labels.length, 1);

                if (maxLabelWidth > availableWidth * 0.8) {
                    rotation = maxRotation;
                }
            }

            if (rotation !== 0) {
                // Improved calculation for rotated label height
                let maxLabelWidth = 0;
                labels.forEach(label => {
                    const metrics = ctx.measureText(String(label));
                    maxLabelWidth = Math.max(maxLabelWidth, metrics.width);
                });

                const rotationRadians = Math.abs(rotation * Math.PI / 180);
                const labelHeight = xScale.ticks.font.size;

                // More accurate height calculation for rotated labels
                maxHeight = Math.abs(maxLabelWidth * Math.sin(rotationRadians)) +
                    Math.abs(labelHeight * Math.cos(rotationRadians)) +
                    xScale.ticks.padding + 15; // Extra padding for rotated labels
            } else {
                // Standard height calculation for horizontal labels
                labels.forEach(label => {
                    const metrics = ctx.measureText(String(label));
                    maxHeight = Math.max(maxHeight,
                        metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent || xScale.ticks.font.size
                    );
                });
                maxHeight += xScale.ticks.padding;
            }

            const xAxisHeight = maxHeight + xScale.grid.tickLength + 10;
            padding.bottom = Math.max(padding.bottom, xAxisHeight);
        }


        if (xScale.title.display) {
            const titleHeight = xScale.title.font.size + xScale.title.padding.top + xScale.title.padding.bottom;
            padding.bottom = Math.max(padding.bottom, titleHeight + 10);
        }

        return padding;
    }

    _calculateTitleHeight() {
        const title = this.options.title;
        const font = this._getFontString(title.font);
        this.ctx.font = font;
        const lineHeight = title.font.lineHeight * title.font.size;
        return lineHeight + title.padding.top + title.padding.bottom;
    }

    _calculateSubtitleHeight() {
        const subtitle = this.options.subtitle;
        const font = this._getFontString(subtitle.font);
        this.ctx.font = font;
        const lineHeight = subtitle.font.lineHeight * subtitle.font.size;
        return lineHeight + subtitle.padding.top + subtitle.padding.bottom;
    }

    _calculateLegendSize() {
        if (!this.data || !this.data.datasets) {
            return { width: 0, height: 0 };
        }

        const labels = this.options.legend.labels;
        const position = this.options.legend.position;
        const isPieOrDoughnut = this.chartType === 'pie' || this.chartType === 'doughnut';

        // Get items to measure
        const itemsToShow = isPieOrDoughnut ? (this.data.labels || []) : this.data.datasets;

        if (itemsToShow.length === 0) {
            return { width: 0, height: 0 };
        }

        // Measure actual text width
        this.ctx.save();
        this.ctx.font = this._getFontString(labels.font);

        let maxTextWidth = 0;
        itemsToShow.forEach((item, index) => {
            const labelText = isPieOrDoughnut
                ? item
                : (item.label || `Dataset ${index + 1}`);
            const textWidth = this.ctx.measureText(String(labelText)).width;
            maxTextWidth = Math.max(maxTextWidth, textWidth);
        });

        this.ctx.restore();

        const itemWidth = labels.boxWidth + labels.padding + maxTextWidth + labels.padding;
        const itemHeight = Math.max(labels.boxHeight, labels.font.size) + labels.padding;

        if (position === 'top' || position === 'bottom') {
            // Calculate how many items can fit per row
            const availableWidth = this.canvas.width / this.pixelRatio - 40; // Leave some margin
            const itemsPerRow = Math.max(1, Math.floor(availableWidth / itemWidth));
            const rows = Math.ceil(itemsToShow.length / itemsPerRow);
            return {
                width: Math.min(availableWidth, itemsToShow.length * itemWidth),
                height: rows * itemHeight + 20
            };
        } else {
            return {
                width: itemWidth + 20,
                height: itemsToShow.length * itemHeight + 20
            };
        }
    }

    _getFontString(fontConfig) {
        return `${fontConfig.style} ${fontConfig.weight} ${fontConfig.size}px ${fontConfig.family}`;
    }

    _drawTitle() {
        if (!this.options.title.display) return;

        const title = this.options.title;
        const padding = this.options.layout.padding;

        this.ctx.save();
        this.ctx.font = this._getFontString(title.font);
        this.ctx.fillStyle = title.color;
        this.ctx.textAlign = title.align;
        this.ctx.textBaseline = 'top';

        const width = this.canvas.width / this.pixelRatio;
        let x = padding.left;

        if (title.align === 'center') {
            x = width / 2;
        } else if (title.align === 'right') {
            x = width - padding.right;
        }

        const y = padding.top + title.padding.top;

        this.ctx.fillText(title.text, x, y);
        this.ctx.restore();
    }

    _drawSubtitle() {
        if (!this.options.subtitle.display) return;

        const subtitle = this.options.subtitle;
        const padding = this.options.layout.padding;

        this.ctx.save();
        this.ctx.font = this._getFontString(subtitle.font);
        this.ctx.fillStyle = subtitle.color;
        this.ctx.textAlign = subtitle.align;
        this.ctx.textBaseline = 'top';

        const width = this.canvas.width / this.pixelRatio;
        let x = padding.left;

        if (subtitle.align === 'center') {
            x = width / 2;
        } else if (subtitle.align === 'right') {
            x = width - padding.right;
        }

        let y = padding.top + subtitle.padding.top;
        if (this.options.title.display) {
            y += this._calculateTitleHeight();
        }

        this.ctx.fillText(subtitle.text, x, y);
        this.ctx.restore();
    }

    _drawLegend() {
        if (!this.options.legend.display || !this.data || !this.data.datasets) return;

        const legend = this.options.legend;
        const labels = legend.labels;
        const position = legend.position;

        this.ctx.save();
        this.ctx.font = this._getFontString(labels.font);

        const isPieOrDoughnut = this.chartType === 'pie' || this.chartType === 'doughnut';
        let itemsToShow = isPieOrDoughnut ? (this.data.labels || []) : this.data.datasets;

        if (itemsToShow.length === 0) {
            this.ctx.restore();
            return;
        }

        // Apply filters and sorting
        if (labels.filter) {
            itemsToShow = itemsToShow.filter((item, index) => labels.filter(item, index, this.data));
        }

        if (labels.sort) {
            itemsToShow = [...itemsToShow].sort((a, b) => labels.sort(a, b, this.data));
        }

        if (legend.reverse) {
            itemsToShow = itemsToShow.reverse();
        }

        // Calculate dimensions
        const maxTextWidth = this._getMaxLegendTextWidth(itemsToShow, isPieOrDoughnut);
        const itemWidth = labels.boxWidth + labels.padding + maxTextWidth + labels.padding;
        const itemHeight = Math.max(labels.boxHeight, labels.font.size) + labels.padding;

        const width = this.canvas.width / this.pixelRatio;
        const height = this.canvas.height / this.pixelRatio;

        let startX, startY;
        const legendSize = this._calculateLegendSize();

        // Calculate starting position
        if (position === 'top') {
            startX = (width - legendSize.width) / 2;
            startY = this.options.layout.padding.top;
            if (this.options.title.display) startY += this._calculateTitleHeight();
            if (this.options.subtitle.display) startY += this._calculateSubtitleHeight();
        } else if (position === 'bottom') {
            startX = (width - legendSize.width) / 2;
            startY = height - this.options.layout.padding.bottom - legendSize.height;
        } else if (position === 'left') {
            startX = this.options.layout.padding.left;
            startY = (height - legendSize.height) / 2;
        } else if (position === 'right') {
            startX = width - this.options.layout.padding.right - legendSize.width;
            startY = (height - legendSize.height) / 2;
        }

        // Clear legend items array
        this.legendItems = [];

        // Calculate items per row for horizontal layouts
        const itemsPerRow = (position === 'top' || position === 'bottom') ?
            Math.max(1, Math.floor((width - 40) / itemWidth)) : 1;

        // Draw legend items
        itemsToShow.forEach((item, index) => {
            const col = index % itemsPerRow;
            const row = Math.floor(index / itemsPerRow);

            const x = startX + col * itemWidth;
            const y = startY + row * itemHeight;

            let bgColor, borderColor, labelText;

            if (isPieOrDoughnut) {
                const dataset = this.data.datasets[0];
                bgColor = Array.isArray(dataset.backgroundColor)
                    ? dataset.backgroundColor[index] || this._getDefaultColor(index)
                    : dataset.backgroundColor || this._getDefaultColor(index);
                borderColor = Array.isArray(dataset.borderColor)
                    ? dataset.borderColor[index]
                    : dataset.borderColor;
                labelText = String(item);
            } else {
                bgColor = item.backgroundColor || this._getDefaultColor(index);
                borderColor = item.borderColor;
                labelText = labels.generateLabels
                    ? labels.generateLabels(item, index, this.data)
                    : (item.label || `Dataset ${index + 1}`);
            }

            const isHovered = this.hoveredLegendIndex === index;
            const boxY = y + itemHeight / 2 - labels.boxHeight / 2;

            // Draw legend marker
            if (labels.usePointStyle) {
                this._drawPointStyle(
                    x + labels.boxWidth / 2,
                    y + itemHeight / 2,
                    labels.boxWidth,
                    bgColor,
                    labels.pointStyle
                );
            } else {
                this.ctx.fillStyle = bgColor;
                this.ctx.fillRect(x, boxY, labels.boxWidth, labels.boxHeight);

                if (borderColor) {
                    this.ctx.strokeStyle = borderColor;
                    this.ctx.lineWidth = 1;
                    this.ctx.strokeRect(x, boxY, labels.boxWidth, labels.boxHeight);
                }
            }

            // Draw legend text
            this.ctx.fillStyle = isHovered ? this._getLightenedColor(labels.color) : labels.color;
            this.ctx.textAlign = labels.textAlign || 'left';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(String(labelText), x + labels.boxWidth + labels.padding, y + itemHeight / 2);

            // Store legend item for interaction
            this.legendItems.push({
                index: index,
                x: x,
                y: y,
                width: itemWidth,
                height: itemHeight,
                label: labelText,
                color: bgColor,
                item: item
            });
        });

        this.ctx.restore();
    }

    _getMaxLegendTextWidth(itemsToShow, isPieOrDoughnut) {
        if (!itemsToShow || itemsToShow.length === 0) return 0;

        let maxWidth = 0;
        itemsToShow.forEach((item, index) => {
            const labelText = isPieOrDoughnut
                ? String(item)
                : (item.label || `Dataset ${index + 1}`);
            const textWidth = this.ctx.measureText(labelText).width;
            maxWidth = Math.max(maxWidth, textWidth);
        });

        return maxWidth;
    }

    _getMaxLegendTextWidth() {
        if (!this.data) return 0;

        const isPieOrDoughnut = this.chartType === 'pie' || this.chartType === 'doughnut';
        const itemsToShow = isPieOrDoughnut ? (this.data.labels || []) : this.data.datasets;

        let maxWidth = 0;
        itemsToShow.forEach((item, index) => {
            const labelText = isPieOrDoughnut
                ? item
                : (item.label || `Dataset ${index + 1}`);
            const textWidth = this.ctx.measureText(labelText).width;
            maxWidth = Math.max(maxWidth, textWidth);
        });

        return maxWidth;
    }

    _drawTooltip() {
        if (!this.tooltip) return;

        const tooltip = this.options.tooltip;
        const tt = this.tooltip;

        this.ctx.save();

        const titleFont = this._getFontString(tooltip.titleFont);
        const bodyFont = this._getFontString(tooltip.bodyFont);
        const footerFont = this._getFontString(tooltip.footerFont);

        this.ctx.font = titleFont;
        const titleWidth = this.ctx.measureText(tt.title).width;

        this.ctx.font = bodyFont;
        let maxWidth = titleWidth;
        tt.body.forEach(line => {
            const lineWidth = this.ctx.measureText(line).width;
            maxWidth = Math.max(maxWidth, lineWidth);
        });

        this.ctx.font = footerFont;
        if (tt.footer) {
            const footerWidth = this.ctx.measureText(tt.footer).width;
            maxWidth = Math.max(maxWidth, footerWidth);
        }

        const padding = tooltip.padding;
        const tooltipWidth = maxWidth + padding.left + padding.right + tooltip.boxWidth + tooltip.boxPadding * 2;
        const lineHeight = tooltip.bodyFont.size * tooltip.bodyFont.lineHeight;
        const footerLineHeight = tooltip.footerFont.size * tooltip.footerFont.lineHeight;
        const tooltipHeight = padding.top + padding.bottom +
            (tt.title ? lineHeight + tooltip.titleMarginBottom : 0) +
            (tt.body.length * lineHeight) +
            (tt.footer ? footerLineHeight + tooltip.footerMarginTop : 0);

        let tooltipX = tt.x + tooltip.caretPadding;
        let tooltipY = tt.y - tooltipHeight / 2;

        const canvasWidth = this.canvas.width / this.pixelRatio;
        const canvasHeight = this.canvas.height / this.pixelRatio;

        if (tooltip.xAlign === 'auto') {
            if (tooltipX + tooltipWidth > canvasWidth) {
                tooltipX = tt.x - tooltipWidth - tooltip.caretPadding;
            }
        } else if (tooltip.xAlign === 'left') {
            tooltipX = tt.x - tooltipWidth - tooltip.caretPadding;
        } else if (tooltip.xAlign === 'right') {
            tooltipX = tt.x + tooltip.caretPadding;
        }

        if (tooltip.yAlign === 'auto') {
            if (tooltipY < 0) tooltipY = 0;
            if (tooltipY + tooltipHeight > canvasHeight) {
                tooltipY = canvasHeight - tooltipHeight;
            }
        } else if (tooltip.yAlign === 'top') {
            tooltipY = tt.y - tooltipHeight - tooltip.caretPadding;
        } else if (tooltip.yAlign === 'bottom') {
            tooltipY = tt.y + tooltip.caretPadding;
        }

        this.ctx.fillStyle = tooltip.backgroundColor;
        this._roundRect(tooltipX, tooltipY, tooltipWidth, tooltipHeight, tooltip.cornerRadius);
        this.ctx.fill();

        if (tooltip.borderWidth > 0) {
            this.ctx.strokeStyle = tooltip.borderColor;
            this.ctx.lineWidth = tooltip.borderWidth;
            this.ctx.stroke();
        }

        let textY = tooltipY + padding.top;

        if (tt.title) {
            this.ctx.font = titleFont;
            this.ctx.fillStyle = tooltip.titleColor;
            this.ctx.textAlign = tooltip.rtl ? 'right' : tooltip.titleAlign;
            this.ctx.textBaseline = 'top';
            const titleX = tooltip.rtl ? tooltipX + tooltipWidth - padding.right : tooltipX + padding.left;
            this.ctx.fillText(tt.title, titleX, textY);
            textY += lineHeight + tooltip.titleMarginBottom;
        }

        this.ctx.font = bodyFont;
        this.ctx.textAlign = tooltip.rtl ? 'right' : tooltip.bodyAlign;

        tt.body.forEach((line, index) => {
            if (tooltip.displayColors && tt.elements && tt.elements[index]) {
                const color = tt.labelColors ? tt.labelColors[index] : { backgroundColor: tt.elements[index].backgroundColor };
                this.ctx.fillStyle = color.backgroundColor || this._getDefaultColor(tt.elements[index].datasetIndex);

                const boxX = tooltip.rtl ? tooltipX + tooltipWidth - padding.right - tooltip.boxWidth : tooltipX + padding.left;
                this.ctx.fillRect(
                    boxX,
                    textY + (lineHeight - tooltip.boxHeight) / 2,
                    tooltip.boxWidth,
                    tooltip.boxHeight
                );
            }

            this.ctx.fillStyle = tt.labelTextColors && tt.labelTextColors[index] ? tt.labelTextColors[index] : tooltip.bodyColor;
            const textX = tooltip.rtl
                ? tooltipX + tooltipWidth - padding.right - (tooltip.displayColors ? tooltip.boxWidth + tooltip.boxPadding : 0)
                : tooltipX + padding.left + (tooltip.displayColors ? tooltip.boxWidth + tooltip.boxPadding : 0);
            this.ctx.fillText(line, textX, textY);
            textY += lineHeight;
        });

        if (tt.footer) {
            this.ctx.font = footerFont;
            this.ctx.fillStyle = tooltip.footerColor;
            this.ctx.textAlign = tooltip.rtl ? 'right' : tooltip.footerAlign;
            textY += tooltip.footerMarginTop;
            const footerX = tooltip.rtl ? tooltipX + tooltipWidth - padding.right : tooltipX + padding.left;
            this.ctx.fillText(tt.footer, footerX, textY);
        }

        this.ctx.restore();
    }

    _roundRect(x, y, width, height, radius) {
        this.ctx.beginPath();
        this.ctx.moveTo(x + radius, y);
        this.ctx.lineTo(x + width - radius, y);
        this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        this.ctx.lineTo(x + width, y + height - radius);
        this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        this.ctx.lineTo(x + radius, y + height);
        this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        this.ctx.lineTo(x, y + radius);
        this.ctx.quadraticCurveTo(x, y, x + radius, y);
        this.ctx.closePath();
    }

    _getDefaultColor(index) {
        const colors = [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
            '#FF9F40', '#FF6384', '#C9CBCF', '#4BC0C0', '#FF9F40'
        ];
        return colors[index % colors.length];
    }

    _animate(callback) {
        this.isAnimating = true;
        this.animationProgress = 0;
        const duration = this.options.animation.duration;
        const delay = this.options.animation.delay || 0;
        const easing = this._getEasingFunction(this.options.animation.easing);
        const loop = this.options.animation.loop || false;
        const animateRotate = this.options.animation.animateRotate !== false;
        const animateScale = this.options.animation.animateScale !== false;

        let startTime = null;
        let loopCount = 0;

        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;

            const elapsed = timestamp - startTime;

            if (elapsed < delay) {
                this.animationFrame = requestAnimationFrame(animate);
                return;
            }

            const adjustedElapsed = elapsed - delay;
            this.animationProgress = Math.min(adjustedElapsed / duration, 1);

            const easedProgress = easing(this.animationProgress);

            if (this.options.animation.onProgress) {
                this.options.animation.onProgress({
                    chart: this,
                    currentStep: easedProgress,
                    numSteps: 1,
                    currentAnimation: {
                        animateRotate: animateRotate,
                        animateScale: animateScale,
                        animationLength: loop ? Infinity : 1
                    }
                });
            }

            callback(easedProgress);

            if (this.animationProgress < 1) {
                this.animationFrame = requestAnimationFrame(animate);
            } else {
                if (loop) {
                    loopCount++;
                    startTime = null;
                    this.animationFrame = requestAnimationFrame(animate);
                } else {
                    this.isAnimating = false;
                    if (this.options.animation.onComplete) {
                        this.options.animation.onComplete({ chart: this });
                    }
                }
            }
        };

        this.animationFrame = requestAnimationFrame(animate);
    }

    _getEasingFunction(name) {
        const easings = {
            linear: t => t,
            easeInQuad: t => t * t,
            easeOutQuad: t => t * (2 - t),
            easeInOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
            easeInCubic: t => t * t * t,
            easeOutCubic: t => (--t) * t * t + 1,
            easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
            easeInQuart: t => t * t * t * t,
            easeOutQuart: t => 1 - (--t) * t * t * t,
            easeInOutQuart: t => t < 0.5 ? 8 * t * t * t * t : 1 - 8 * (--t) * t * t * t,
            easeInQuint: t => t * t * t * t * t,
            easeOutQuint: t => 1 + (--t) * t * t * t * t,
            easeInOutQuint: t => t < 0.5 ? 16 * t * t * t * t * t : 1 + 16 * (--t) * t * t * t * t,
            easeInSine: t => 1 - Math.cos(t * Math.PI / 2),
            easeOutSine: t => Math.sin(t * Math.PI / 2),
            easeInOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
            easeInExpo: t => t === 0 ? 0 : Math.pow(2, 10 * (t - 1)),
            easeOutExpo: t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
            easeInOutExpo: t => {
                if (t === 0 || t === 1) return t;
                if (t < 0.5) return Math.pow(2, 20 * t - 10) / 2;
                return (2 - Math.pow(2, -20 * t + 10)) / 2;
            },
            easeInCirc: t => 1 - Math.sqrt(1 - t * t),
            easeOutCirc: t => Math.sqrt(1 - (--t) * t),
            easeInOutCirc: t => {
                if (t < 0.5) return (1 - Math.sqrt(1 - 4 * t * t)) / 2;
                return (Math.sqrt(1 - (-2 * t + 2) * (-2 * t + 2)) + 1) / 2;
            },
            easeInElastic: t => {
                if (t === 0 || t === 1) return t;
                return -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * (2 * Math.PI) / 3);
            },
            easeOutElastic: t => {
                if (t === 0 || t === 1) return t;
                return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1;
            },
            easeInOutElastic: t => {
                if (t === 0 || t === 1) return t;
                if (t < 0.5) {
                    return -(Math.pow(2, 20 * t - 10) * Math.sin((20 * t - 11.125) * (2 * Math.PI) / 4.5)) / 2;
                }
                return (Math.pow(2, -20 * t + 10) * Math.sin((20 * t - 11.125) * (2 * Math.PI) / 4.5)) / 2 + 1;
            },
            easeInBack: t => {
                const c = 1.70158;
                return t * t * ((c + 1) * t - c);
            },
            easeOutBack: t => {
                const c = 1.70158;
                return 1 + (--t) * t * ((c + 1) * t + c);
            },
            easeInOutBack: t => {
                const c = 1.70158 * 1.525;
                if (t < 0.5) {
                    return (2 * t) * (2 * t) * ((c + 1) * 2 * t - c) / 2;
                }
                return ((2 * t - 2) * (2 * t - 2) * ((c + 1) * (2 * t - 2) + c) + 2) / 2;
            },
            easeInBounce: t => 1 - easings.easeOutBounce(1 - t),
            easeOutBounce: t => {
                if (t < 1 / 2.75) {
                    return 7.5625 * t * t;
                } else if (t < 2 / 2.75) {
                    return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
                } else if (t < 2.5 / 2.75) {
                    return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
                } else {
                    return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
                }
            },
            easeInOutBounce: t => {
                if (t < 0.5) return easings.easeInBounce(t * 2) / 2;
                return easings.easeOutBounce(t * 2 - 1) / 2 + 0.5;
            }
        };

        return easings[name] || easings.linear;
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.options.backgroundColor && this.options.backgroundColor !== 'transparent') {
            this.ctx.save();
            this.ctx.fillStyle = this.options.backgroundColor;
            this.ctx.fillRect(0, 0, this.canvas.width / this.pixelRatio, this.canvas.height / this.pixelRatio);
            this.ctx.restore();
        }
    }

    render() {
        this._executePluginHook('beforeDraw', this);

        // this._debugYAxis()

        this.clear();
        this._calculateChartArea();
        this._drawTitle();
        this._drawSubtitle();
        this._drawLegend();

        if (this.chartType && this.data) {
            const renderMethod = `_render${this.chartType.charAt(0).toUpperCase() + this.chartType.slice(1)}Chart`;
            if (typeof this[renderMethod] === 'function') {
                this[renderMethod](1);
            }
        }

        this._drawTooltip();

        this._executePluginHook('afterDraw', this);
    }

    renderBarChart(data, options = {}) {
        this.data = data;
        this.chartType = 'bar';
        this.options = this._mergeOptions(this.options, options);

        if (this.options.animation.duration > 0) {
            this._animate((progress) => {
                this.clear();
                this._calculateChartArea();
                this._drawTitle();
                this._drawSubtitle();
                this._drawLegend();
                this._renderBarChart(progress);
                this._drawTooltip();
            });
        } else {
            this.render();
        }
    }

    _renderBarChart(progress = 1) {
        if (!this.data || !this.data.datasets) return;

        const chartArea = this.chartArea;
        const datasets = this.data.datasets;
        const labels = this.data.labels || [];

        this._drawAxes();

        const barOptions = this.options.datasets.bar;
        const categoryCount = labels.length;
        const datasetCount = datasets.length;
        const categoryWidth = chartArea.width / categoryCount;

        const categoryPercentage = barOptions.categoryPercentage;
        const barPercentage = barOptions.barPercentage;
        const isStacked = barOptions.grouped === false && this.options.scales.x.stacked;

        const yScale = this._getScale('y');
        const maxValue = yScale.max;
        const minValue = yScale.min;
        const valueRange = maxValue - minValue;

        this.dataPoints = [];
        this.stackedData = {};

        if (isStacked) {
            for (let i = 0; i < categoryCount; i++) {
                this.stackedData[i] = { positive: 0, negative: 0 };
            }
        }

        const usableWidth = categoryWidth * categoryPercentage;
        const groupCount = isStacked ? 1 : datasetCount;
        const barWidth = (usableWidth / groupCount) * barPercentage;
        const barSpacing = (usableWidth - barWidth * groupCount) / (groupCount + 1);

        datasets.forEach((dataset, datasetIndex) => {
            const data = dataset.data || [];
            const backgroundColor = dataset.backgroundColor || this._getDefaultColor(datasetIndex);
            const borderColor = dataset.borderColor || backgroundColor;
            const borderWidth = dataset.borderWidth !== undefined ? dataset.borderWidth : this.options.elements.bar.borderWidth;
            const borderRadius = dataset.borderRadius !== undefined ? dataset.borderRadius : this.options.elements.bar.borderRadius;

            data.forEach((value, index) => {
                if (value === null || value === undefined) {
                    if (barOptions.skipNull === false) return;
                }

                const categoryX = chartArea.left + index * categoryWidth;
                let barX, barHeight, barY;

                if (isStacked) {
                    const sign = value >= 0 ? 'positive' : 'negative';
                    const stackedValue = this.stackedData[index][sign];
                    barX = categoryX + barSpacing;

                    const normalizedStart = (stackedValue - minValue) / valueRange;
                    const normalizedEnd = (stackedValue + value - minValue) / valueRange;

                    const barHeightStart = normalizedStart * chartArea.height;
                    const barHeightEnd = normalizedEnd * chartArea.height;

                    barHeight = Math.abs(barHeightEnd - barHeightStart) * progress;
                    barY = chartArea.bottom - Math.max(barHeightStart, barHeightEnd);

                    this.stackedData[index][sign] = stackedValue + value;
                } else {
                    barX = categoryX + barSpacing + datasetIndex * (barWidth + barSpacing);
                    const normalizedValue = (value - minValue) / valueRange;
                    barHeight = normalizedValue * chartArea.height * progress;
                    barY = chartArea.bottom - barHeight;
                }

                this.ctx.save();

                const isHovered = this.hoveredElement &&
                    this.hoveredElement.datasetIndex === datasetIndex &&
                    this.hoveredElement.index === index;

                if (Array.isArray(backgroundColor)) {
                    this.ctx.fillStyle = backgroundColor[index] || this._getDefaultColor(index);
                } else if (typeof backgroundColor === 'object' && backgroundColor.type === 'gradient') {
                    this.ctx.fillStyle = this._createGradient(backgroundColor, barX, barY, barWidth, barHeight);
                } else {
                    this.ctx.fillStyle = backgroundColor;
                }

                if (isHovered) {
                    this.ctx.globalAlpha = 0.8;
                }

                if (borderRadius > 0) {
                    this._roundRect(barX, barY, barWidth, barHeight, borderRadius);
                    this.ctx.fill();

                    if (borderWidth > 0) {
                        this.ctx.strokeStyle = borderColor;
                        this.ctx.lineWidth = borderWidth;
                        this.ctx.stroke();
                    }
                } else {
                    this.ctx.fillRect(barX, barY, barWidth, barHeight);

                    if (borderWidth > 0) {
                        this.ctx.strokeStyle = borderColor;
                        this.ctx.lineWidth = borderWidth;
                        this.ctx.strokeRect(barX, barY, barWidth, barHeight);
                    }
                }

                this.ctx.restore();

                this.dataPoints.push({
                    type: 'bar',
                    datasetIndex: datasetIndex,
                    index: index,
                    x: barX,
                    y: barY,
                    width: barWidth,
                    height: barHeight,
                    value: value,
                    label: labels[index],
                    backgroundColor: backgroundColor
                });
            });
        });
    }

    _drawAxes() {
        const xScale = this.options.scales.x;
        const yScale = this.options.scales.y;

        if (xScale.display) {
            this._drawXAxis();
        }

        if (yScale.display) {
            this._drawYAxis();
        }
    }

    _drawXAxis() {
        const xScale = this.options.scales.x;
        const chartArea = this.chartArea;
        const labels = this.data.labels || [];

        if (labels.length === 0) return;

        this.ctx.save();

        // Draw grid lines (existing code remains the same)
        if (xScale.grid.drawOnChartArea) {
            this.ctx.strokeStyle = xScale.grid.color;
            this.ctx.lineWidth = xScale.grid.lineWidth;

            labels.forEach((label, index) => {
                let x;
                if (this.chartType === 'bar') {
                    const categoryWidth = chartArea.width / labels.length;
                    x = chartArea.left + (index + 0.5) * categoryWidth;
                } else {
                    x = chartArea.left + (index / Math.max(labels.length - 1, 1)) * chartArea.width;
                }

                this.ctx.beginPath();
                this.ctx.moveTo(x, chartArea.top);
                this.ctx.lineTo(x, chartArea.bottom);
                this.ctx.stroke();
            });
        }

        // Draw border (existing code remains the same)
        if (xScale.grid.drawBorder) {
            this.ctx.strokeStyle = xScale.grid.borderColor;
            this.ctx.lineWidth = xScale.grid.borderWidth;
            this.ctx.beginPath();
            this.ctx.moveTo(chartArea.left, chartArea.bottom);
            this.ctx.lineTo(chartArea.right, chartArea.bottom);
            this.ctx.stroke();
        }

        // Draw labels with IMPROVED rotation and spacing
        if (xScale.ticks.display) {
            this.ctx.fillStyle = xScale.ticks.color;
            this.ctx.font = this._getFontString(xScale.ticks.font);

            const maxRotation = xScale.ticks.maxRotation || 0;
            const minRotation = xScale.ticks.minRotation || 0;

            // Calculate rotation needed based on available space
            // Force no rotation
            let rotation = 0;
            const rotationRadians = (rotation * Math.PI) / 180;

            // Calculate dynamic spacing based on rotation
            let labelSpacing;
            if (rotation !== 0) {
                // For rotated labels, calculate the height needed
                const maxLabelWidth = Math.max(...labels.map(label =>
                    this.ctx.measureText(String(label)).width
                ));
                const labelHeight = xScale.ticks.font.size;

                // Calculate the projected height when rotated
                const projectedHeight = Math.abs(maxLabelWidth * Math.sin(rotationRadians)) +
                    Math.abs(labelHeight * Math.cos(rotationRadians));

                labelSpacing = Math.ceil(projectedHeight) + xScale.ticks.padding + 5;
            } else {
                // For horizontal labels, use standard spacing
                labelSpacing = xScale.ticks.font.size + xScale.ticks.padding + 5;
            }

            // Skip labels if there are too many for the available space
            const minLabelGap = rotation !== 0 ? 40 : 60; // More space for rotated labels
            const maxLabels = Math.floor(chartArea.width / minLabelGap);
            const skipFactor = Math.max(1, Math.ceil(labels.length / maxLabels));

            labels.forEach((label, index) => {
                // Skip labels to prevent overlap, but always show first and last
                if (skipFactor > 1 && index !== 0 && index !== labels.length - 1 && index % skipFactor !== 0) {
                    return;
                }

                let x;
                if (this.chartType === 'bar') {
                    const categoryWidth = chartArea.width / labels.length;
                    x = chartArea.left + (index + 0.5) * categoryWidth;
                } else {
                    x = chartArea.left + (index / Math.max(labels.length - 1, 1)) * chartArea.width;
                }

                // Draw tick marks
                if (xScale.grid.drawTicks) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(x, chartArea.bottom);
                    this.ctx.lineTo(x, chartArea.bottom + xScale.grid.tickLength);
                    this.ctx.strokeStyle = xScale.grid.color;
                    this.ctx.lineWidth = xScale.grid.lineWidth;
                    this.ctx.stroke();
                }

                // Prepare label text with truncation for rotated labels
                let displayLabel = String(label);
                const maxLabelWidth = chartArea.width / labels.length * 0.9;

                if (rotation === 0) {
                    // Only truncate horizontal labels
                    const labelMetrics = this.ctx.measureText(displayLabel);
                    if (labelMetrics.width > maxLabelWidth) {
                        while (this.ctx.measureText(displayLabel + '...').width > maxLabelWidth && displayLabel.length > 0) {
                            displayLabel = displayLabel.slice(0, -1);
                        }
                        displayLabel += '...';
                    }
                }

                // Draw the label with proper rotation handling
                this.ctx.save();
                this.ctx.translate(x, chartArea.bottom + labelSpacing);

                if (rotation !== 0) {
                    this.ctx.rotate(rotationRadians);

                    // Improved alignment for rotated labels
                    if (rotation > 0) {
                        // Clockwise rotation - align right
                        this.ctx.textAlign = 'right';
                        this.ctx.textBaseline = 'middle';
                    } else {
                        // Counter-clockwise rotation - align left  
                        this.ctx.textAlign = 'left';
                        this.ctx.textBaseline = 'middle';
                    }
                } else {
                    // No rotation - center align
                    this.ctx.textAlign = 'center';
                    this.ctx.textBaseline = 'top';
                }

                this.ctx.fillStyle = xScale.ticks.color;
                this.ctx.fillText(displayLabel, 0, 0);
                this.ctx.restore();
            });
        }

        // Draw axis title with adjusted position for rotated labels
        if (xScale.title.display && xScale.title.text) {
            this.ctx.fillStyle = xScale.title.color;
            this.ctx.font = this._getFontString(xScale.title.font);
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'top';

            const x = chartArea.left + chartArea.width / 2;

            // Calculate extra space needed for rotated labels
            const rotation = xScale.ticks.maxRotation || 0;
            let extraTitleSpace = 30; // Default space

            if (rotation !== 0) {
                const maxLabelWidth = Math.max(...labels.map(label =>
                    this.ctx.measureText(String(label)).width
                ));
                const rotationRadians = Math.abs(rotation * Math.PI / 180);
                const projectedHeight = Math.abs(maxLabelWidth * Math.sin(rotationRadians));
                extraTitleSpace = Math.ceil(projectedHeight) + 40;
            }

            const y = chartArea.bottom + xScale.ticks.padding + extraTitleSpace;

            this.ctx.fillText(xScale.title.text, x, y);
        }

        this.ctx.restore();
    }
    updateChartType(newChartType, data, options = {}) {
        // Cancel any ongoing animation immediately
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }

        // Stop animation flag
        this.isAnimating = false;
        this.animationProgress = 0;

        // Clear all interaction states
        this.hoveredElement = null;
        this.hoveredElements = [];
        this.selectedElement = null;
        this.tooltip = null;
        this.dataPoints = [];
        this.legendItems = [];

        // Update chart type
        this.chartType = newChartType;

        // Update data if provided
        if (data) {
            this.data = data;
        }

        // Merge new options
        if (options && Object.keys(options).length > 0) {
            this.options = this._mergeOptions(this.options, options);
        }

        // Force disable animation for instant switch
        const originalDuration = this.options.animation.duration;
        this.options.animation.duration = 0;

        // Clear and render immediately
        this.clear();
        this._calculateChartArea();
        this._drawTitle();
        this._drawSubtitle();
        this._drawLegend();

        // Render the new chart type
        const renderMethod = `_render${newChartType.charAt(0).toUpperCase() + newChartType.slice(1)}Chart`;
        if (typeof this[renderMethod] === 'function') {
            this[renderMethod](1); // Render at 100% immediately
        }

        this._drawTooltip();

        // Restore animation duration for future interactions
        this.options.animation.duration = originalDuration;
    }

    _drawYAxis() {
        const yScale = this.options.scales.y;
        const chartArea = this.chartArea;
        const scale = this._getScale('y');

        this.ctx.save();

        // Draw grid lines
        if (yScale.grid.drawOnChartArea && scale.ticks && scale.ticks.length > 0) {
            this.ctx.strokeStyle = yScale.grid.color;
            this.ctx.lineWidth = yScale.grid.lineWidth;

            scale.ticks.forEach(tick => {
                const y = chartArea.bottom - ((tick - scale.min) / (scale.max - scale.min)) * chartArea.height;

                this.ctx.beginPath();
                this.ctx.moveTo(chartArea.left, y);
                this.ctx.lineTo(chartArea.right, y);
                this.ctx.stroke();
            });
        }

        // Draw border
        if (yScale.grid.drawBorder) {
            this.ctx.strokeStyle = yScale.grid.borderColor;
            this.ctx.lineWidth = yScale.grid.borderWidth;
            this.ctx.beginPath();
            this.ctx.moveTo(chartArea.left, chartArea.top);
            this.ctx.lineTo(chartArea.left, chartArea.bottom);
            this.ctx.stroke();
        }

        // Draw labels
        if (yScale.ticks.display && scale.ticks && scale.ticks.length > 0) {
            this.ctx.fillStyle = yScale.ticks.color;
            this.ctx.font = this._getFontString(yScale.ticks.font);
            this.ctx.textAlign = 'right';
            this.ctx.textBaseline = 'middle';

            scale.ticks.forEach((tick, tickIndex) => {
                const y = chartArea.bottom - ((tick - scale.min) / (scale.max - scale.min)) * chartArea.height;
                const x = chartArea.left - yScale.ticks.padding;

                // Draw tick marks
                if (yScale.grid.drawTicks) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(chartArea.left - yScale.grid.tickLength, y);
                    this.ctx.lineTo(chartArea.left, y);
                    this.ctx.strokeStyle = yScale.grid.color;
                    this.ctx.lineWidth = yScale.grid.lineWidth;
                    this.ctx.stroke();
                }

                // Format label
                let label;
                if (yScale.ticks.callback) {
                    label = yScale.ticks.callback(tick, tickIndex, scale.ticks);
                } else if (yScale.ticks.precision !== undefined) {
                    label = tick.toFixed(yScale.ticks.precision);
                } else {
                    label = tick.toString();
                }

                // Draw label backdrop if needed
                if (yScale.ticks.showLabelBackdrop) {
                    const labelMetrics = this.ctx.measureText(String(label));
                    const backdropWidth = labelMetrics.width + yScale.ticks.backdropPadding * 2;
                    const backdropHeight = yScale.ticks.font.size + yScale.ticks.backdropPadding * 2;

                    this.ctx.fillStyle = yScale.ticks.backdropColor;
                    this._roundRect(x - backdropWidth - yScale.ticks.backdropPadding, y - backdropHeight / 2, backdropWidth, backdropHeight, 2);
                    this.ctx.fill();
                }

                this.ctx.fillStyle = yScale.ticks.color;
                this.ctx.fillText(String(label), x, y);
            });
        }

        // Draw axis title
        if (yScale.title.display && yScale.title.text) {
            this.ctx.save();
            this.ctx.fillStyle = yScale.title.color;
            this.ctx.font = this._getFontString(yScale.title.font);
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'bottom';

            const x = chartArea.left - yScale.ticks.padding - 60;
            const y = chartArea.top + chartArea.height / 2;

            this.ctx.translate(x, y);
            this.ctx.rotate(-Math.PI / 2);
            this.ctx.fillText(yScale.title.text, 0, 0);
            this.ctx.restore();
        }

        this.ctx.restore();
    }

    _getScale(axis) {
        const scaleOptions = this.options.scales[axis];

        if (scaleOptions.type === 'linear') {
            return this._getLinearScale(axis);
        } else if (scaleOptions.type === 'logarithmic') {
            return this._getLogarithmicScale(axis);
        } else if (scaleOptions.type === 'category') {
            return this._getCategoryScale(axis);
        } else if (scaleOptions.type === 'time') {
            return this._getTimeScale(axis);
        }

        return this._getLinearScale(axis);
    }

    _getLinearScale(axis) {
        const scaleOptions = this.options.scales[axis];
        const datasets = this.data?.datasets || [];

        let min = scaleOptions.min;
        let max = scaleOptions.max;

        if (min === undefined || max === undefined) {
            const values = [];

            if (this.data && datasets.length > 0) {
                datasets.forEach(dataset => {
                    (dataset.data || []).forEach(item => {
                        if (this.chartType === 'scatter' || this.chartType === 'bubble') {
                            if (item && typeof item === 'object') {
                                if (axis === 'x' && item.x !== null && item.x !== undefined) {
                                    values.push(item.x);
                                } else if (axis === 'y' && item.y !== null && item.y !== undefined) {
                                    values.push(item.y);
                                }
                            }
                        } else {
                            if (item !== null && item !== undefined) {
                                values.push(item);
                            }
                        }
                    });
                });
            }

            if (values.length > 0) {
                const dataMin = Math.min(...values);
                const dataMax = Math.max(...values);

                if (min === undefined) {
                    min = scaleOptions.beginAtZero ? Math.min(0, dataMin) : dataMin;
                    if (scaleOptions.suggestedMin !== undefined) {
                        min = Math.min(min, scaleOptions.suggestedMin);
                    }
                }

                if (max === undefined) {
                    max = scaleOptions.beginAtZero ? Math.max(0, dataMax) : dataMax;
                    if (scaleOptions.suggestedMax !== undefined) {
                        max = Math.max(max, scaleOptions.suggestedMax);
                    }
                }

                if (scaleOptions.grace) {
                    const range = max - min;
                    const grace = typeof scaleOptions.grace === 'number' ? scaleOptions.grace : range * 0.1;
                    min -= grace;
                    max += grace;
                }
            } else {
                min = scaleOptions.beginAtZero ? 0 : -1;
                max = scaleOptions.beginAtZero ? 1 : 1;
            }
        }

        // Ensure we have a valid range
        if (min === max) {
            if (min === 0) {
                min = 0;
                max = 1;
            } else {
                min = min - Math.abs(min) * 0.1;
                max = max + Math.abs(max) * 0.1;
            }
        }

        // Better tick generation
        const tickCount = scaleOptions.ticks.count || scaleOptions.ticks.maxTicksLimit || 6;
        let stepSize = scaleOptions.ticks.stepSize;

        if (!stepSize) {
            stepSize = this._calculateNiceStepSize(min, max, tickCount);
        }

        const ticks = [];

        if (scaleOptions.ticks.count) {
            // Use specified count
            const step = (max - min) / (scaleOptions.ticks.count - 1);
            for (let i = 0; i < scaleOptions.ticks.count; i++) {
                ticks.push(min + i * step);
            }
        } else {
            // Generate ticks with nice intervals
            let tickMin = Math.floor(min / stepSize) * stepSize;
            let current = tickMin;

            // Ensure we start from 0 if beginAtZero is true
            if (scaleOptions.beginAtZero && min >= 0) {
                current = 0;
            }

            while (current <= max && ticks.length < tickCount) {
                ticks.push(current);
                current += stepSize;
            }

            // Ensure we have at least 3 ticks for better visualization
            if (ticks.length < 3) {
                ticks.length = 0; // Clear ticks
                const intervals = Math.max(3, tickCount - 1);
                const step = (max - min) / intervals;
                for (let i = 0; i <= intervals; i++) {
                    ticks.push(min + i * step);
                }
            }
        }

        // Round ticks to avoid floating point precision issues
        const roundedTicks = ticks.map(tick => {
            if (stepSize >= 1) {
                return Math.round(tick);
            } else {
                return Math.round(tick * 100) / 100;
            }
        });

        return {
            type: 'linear',
            min: scaleOptions.reverse ? max : min,
            max: scaleOptions.reverse ? min : max,
            ticks: scaleOptions.reverse ? roundedTicks.reverse() : roundedTicks,
            stepSize: stepSize
        };
    }

    _calculateNiceStepSize(min, max, maxTicks) {
        const range = max - min;

        if (range === 0) return 1;

        const roughStep = range / (maxTicks - 1);

        // Calculate the magnitude (power of 10)
        const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));

        // Normalize the step to a value between 1 and 10
        const normalizedStep = roughStep / magnitude;

        // Choose nice step values
        let niceStep;
        if (normalizedStep <= 1) {
            niceStep = 1;
        } else if (normalizedStep <= 2) {
            niceStep = 2;
        } else if (normalizedStep <= 2.5) {
            niceStep = 2.5;
        } else if (normalizedStep <= 5) {
            niceStep = 5;
        } else {
            niceStep = 10;
        }

        return niceStep * magnitude;
    }

    _calculateStepSize(min, max, maxTicks) {
        const range = max - min;
        const roughStep = range / (maxTicks - 1);
        const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
        const normalizedStep = roughStep / magnitude;

        let niceStep;
        if (normalizedStep <= 1) niceStep = 1;
        else if (normalizedStep <= 2) niceStep = 2;
        else if (normalizedStep <= 5) niceStep = 5;
        else niceStep = 10;

        return niceStep * magnitude;
    }

    _getLogarithmicScale(axis) {
        const scaleOptions = this.options.scales[axis];
        const datasets = this.data.datasets || [];

        const values = [];
        datasets.forEach(dataset => {
            (dataset.data || []).forEach(value => {
                if (value !== null && value !== undefined && value > 0) {
                    values.push(value);
                }
            });
        });

        let min = scaleOptions.min || Math.min(...values);
        let max = scaleOptions.max || Math.max(...values);

        min = Math.max(min, 0.0001);

        const minExp = Math.floor(Math.log10(min));
        const maxExp = Math.ceil(Math.log10(max));

        const ticks = [];
        for (let exp = minExp; exp <= maxExp; exp++) {
            ticks.push(Math.pow(10, exp));
        }

        return {
            type: 'logarithmic',
            min: ticks[0],
            max: ticks[ticks.length - 1],
            ticks: ticks
        };
    }

    _getCategoryScale(axis) {
        const scaleOptions = this.options.scales[axis];
        const labels = this.data.labels || [];

        return {
            type: 'category',
            min: 0,
            max: labels.length - 1,
            ticks: labels,
            labels: labels
        };
    }

    _getTimeScale(axis) {
        const scaleOptions = this.options.scales[axis];
        const datasets = this.data.datasets || [];

        const timestamps = [];
        datasets.forEach(dataset => {
            (dataset.data || []).forEach(point => {
                if (point && point.x) {
                    timestamps.push(new Date(point.x).getTime());
                }
            });
        });

        const min = scaleOptions.min || Math.min(...timestamps);
        const max = scaleOptions.max || Math.max(...timestamps);

        const range = max - min;
        const tickCount = 10;
        const stepSize = range / tickCount;

        const ticks = [];
        for (let i = 0; i <= tickCount; i++) {
            ticks.push(min + i * stepSize);
        }

        return {
            type: 'time',
            min: min,
            max: max,
            ticks: ticks
        };
    }

    renderLineChart(data, options = {}) {
        this.data = data;
        this.chartType = 'line';
        this.options = this._mergeOptions(this.options, options);

        if (this.options.animation.duration > 0) {
            this._animate((progress) => {
                this.clear();
                this._calculateChartArea();
                this._drawTitle();
                this._drawSubtitle();
                this._drawLegend();
                this._renderLineChart(progress);
                this._drawTooltip();
            });
        } else {
            this.render();
        }
    }

    _renderLineChart(progress = 1) {
        if (!this.data || !this.data.datasets) return;

        const chartArea = this.chartArea;
        const datasets = this.data.datasets;
        const labels = this.data.labels || [];

        // IMPORTANT: Make sure axes are drawn first
        this._drawAxes();

        const yScale = this._getScale('y');
        const maxValue = yScale.max;
        const minValue = yScale.min;
        const valueRange = maxValue - minValue;

        // Prevent division by zero
        if (valueRange === 0) {
            console.warn('Y-axis range is zero, skipping line chart rendering');
            return;
        }

        this.dataPoints = [];

        datasets.forEach((dataset, datasetIndex) => {
            const data = dataset.data || [];
            const borderColor = dataset.borderColor || this._getDefaultColor(datasetIndex);
            const backgroundColor = dataset.backgroundColor || borderColor;
            const borderWidth = dataset.borderWidth !== undefined ? dataset.borderWidth : this.options.elements.line.borderWidth;
            const tension = dataset.tension !== undefined ? dataset.tension : this.options.elements.line.tension;
            const fill = dataset.fill !== undefined ? dataset.fill : this.options.elements.line.fill;
            const pointRadius = dataset.pointRadius !== undefined ? dataset.pointRadius : this.options.elements.point.radius;
            const pointBackgroundColor = dataset.pointBackgroundColor || borderColor;
            const pointBorderColor = dataset.pointBorderColor || '#fff';
            const pointBorderWidth = dataset.pointBorderWidth !== undefined ? dataset.pointBorderWidth : this.options.elements.point.borderWidth;
            const spanGaps = dataset.spanGaps !== undefined ? dataset.spanGaps : this.options.datasets.line.spanGaps;
            const stepped = dataset.stepped !== undefined ? dataset.stepped : this.options.datasets.line.stepped || this.options.elements.line.stepped;

            let points = [];
            const allPoints = data.map((value, index) => {
                if (value === null || value === undefined) return null;

                const x = chartArea.left + (index / Math.max(labels.length - 1, 1)) * chartArea.width;
                const normalizedValue = (value - minValue) / valueRange;
                const y = chartArea.bottom - normalizedValue * chartArea.height;

                return { x, y, value, index };
            });

            if (spanGaps) {
                points = allPoints.filter(p => p !== null);
            } else {
                points = allPoints;
            }

            const animatedPoints = points.slice(0, Math.ceil(points.length * progress));

            this.ctx.save();

            // Draw fill area
            if (fill && animatedPoints.length > 0) {
                this.ctx.beginPath();
                this.ctx.moveTo(animatedPoints[0].x, chartArea.bottom);

                this._drawLine(animatedPoints.filter(p => p !== null), tension, stepped, true);

                this.ctx.lineTo(animatedPoints[animatedPoints.length - 1].x, chartArea.bottom);
                this.ctx.closePath();

                if (typeof backgroundColor === 'object' && backgroundColor.type === 'gradient') {
                    this.ctx.fillStyle = this._createGradient(backgroundColor, chartArea.left, chartArea.top, chartArea.width, chartArea.height);
                } else {
                    this.ctx.fillStyle = backgroundColor;
                }

                this.ctx.globalAlpha = 0.3;
                this.ctx.fill();
                this.ctx.globalAlpha = 1;
            }

            // Draw line
            if (animatedPoints.length > 0) {
                this.ctx.beginPath();
                this.ctx.strokeStyle = borderColor;
                this.ctx.lineWidth = borderWidth;
                this.ctx.lineJoin = 'round';
                this.ctx.lineCap = 'round';

                this._drawLine(animatedPoints.filter(p => p !== null), tension, stepped, false);

                this.ctx.stroke();
            }

            // Draw points
            animatedPoints.forEach((point, index) => {
                if (point === null) return;

                const isHovered = this.hoveredElement &&
                    this.hoveredElement.datasetIndex === datasetIndex &&
                    this.hoveredElement.index === point.index;

                const radius = isHovered
                    ? (dataset.pointHoverRadius || this.options.elements.point.hoverRadius || pointRadius * 1.5)
                    : pointRadius;

                if (radius > 0) {
                    this.ctx.beginPath();
                    this.ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
                    this.ctx.fillStyle = pointBackgroundColor;
                    this.ctx.fill();

                    if (pointBorderWidth > 0) {
                        this.ctx.strokeStyle = pointBorderColor;
                        this.ctx.lineWidth = pointBorderWidth;
                        this.ctx.stroke();
                    }
                }

                this.dataPoints.push({
                    type: 'point',
                    datasetIndex: datasetIndex,
                    index: point.index,
                    x: point.x,
                    y: point.y,
                    radius: radius,
                    value: point.value,
                    label: labels[point.index],
                    backgroundColor: pointBackgroundColor
                });
            });

            this.ctx.restore();
        });
    }

    _debugYAxis() {
        // Only debug if data exists
        if (!this.data) {
            console.log('Y Scale Debug: No data available yet');
            return;
        }

        const yScale = this._getScale('y');
        console.log('Y Scale Debug:', {
            display: this.options.scales.y.display,
            scale: yScale,
            chartArea: this.chartArea,
            hasData: !!this.data
        });
    }

    _drawLine(points, tension, stepped, isFill) {
        points.forEach((point, index) => {
            if (point === null) return;

            if (index === 0) {
                this.ctx.moveTo(point.x, point.y);
            } else {
                const prev = points[index - 1];
                if (prev === null) {
                    this.ctx.moveTo(point.x, point.y);
                } else if (stepped) {
                    if (stepped === 'before' || stepped === true) {
                        this.ctx.lineTo(prev.x, point.y);
                        this.ctx.lineTo(point.x, point.y);
                    } else if (stepped === 'after') {
                        this.ctx.lineTo(point.x, prev.y);
                        this.ctx.lineTo(point.x, point.y);
                    } else {
                        const midX = (prev.x + point.x) / 2;
                        this.ctx.lineTo(midX, prev.y);
                        this.ctx.lineTo(midX, point.y);
                        this.ctx.lineTo(point.x, point.y);
                    }
                } else if (tension > 0) {
                    const cp1x = prev.x + (point.x - prev.x) / 3;
                    const cp1y = prev.y;
                    const cp2x = point.x - (point.x - prev.x) / 3;
                    const cp2y = point.y;
                    this.ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, point.x, point.y);
                } else {
                    this.ctx.lineTo(point.x, point.y);
                }
            }
        });
    }

    renderPieChart(data, options = {}) {
        this.data = data;
        this.chartType = 'pie';
        this.options = this._mergeOptions(this.options, options);

        if (this.options.animation.duration > 0) {
            this._animate((progress) => {
                this.clear();
                this._calculateChartArea();
                this._drawTitle();
                this._drawSubtitle();
                this._drawLegend();
                this._renderPieChart(progress);
                this._drawTooltip();
            });
        } else {
            this.render();
        }
    }

    _renderPieChart(progress = 1) {
        if (!this.data || !this.data.datasets || !this.data.datasets[0]) return;

        const chartArea = this.chartArea;
        const dataset = this.data.datasets[0];
        const data = dataset.data || [];
        const labels = this.data.labels || [];

        const centerX = chartArea.left + chartArea.width / 2;
        const centerY = chartArea.top + chartArea.height / 2;
        const radius = Math.min(chartArea.width, chartArea.height) / 2 * 0.8;

        const total = data.reduce((sum, value) => sum + (value || 0), 0);

        const pieOptions = this.options.datasets.pie;
        const rotation = (pieOptions.rotation || 0) * Math.PI / 180;
        const circumference = (pieOptions.circumference || 360) * Math.PI / 180;
        const spacing = pieOptions.spacing || 0;

        this.dataPoints = [];

        let currentAngle = rotation;

        data.forEach((value, index) => {
            if (value === null || value === undefined || value <= 0) return;

            const sliceAngle = (value / total) * circumference * progress;
            const endAngle = currentAngle + sliceAngle;

            const backgroundColor = Array.isArray(dataset.backgroundColor)
                ? dataset.backgroundColor[index] || this._getDefaultColor(index)
                : dataset.backgroundColor || this._getDefaultColor(index);

            const borderColor = Array.isArray(dataset.borderColor)
                ? dataset.borderColor[index] || '#fff'
                : dataset.borderColor || '#fff';

            const borderWidth = dataset.borderWidth !== undefined ? dataset.borderWidth : this.options.elements.arc.borderWidth;

            const isHovered = this.hoveredElement &&
                this.hoveredElement.datasetIndex === 0 &&
                this.hoveredElement.index === index;

            const offset = isHovered ? 10 : 0;
            const offsetX = Math.cos((currentAngle + endAngle) / 2) * offset;
            const offsetY = Math.sin((currentAngle + endAngle) / 2) * offset;

            this.ctx.save();
            this.ctx.translate(offsetX, offsetY);

            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY);
            this.ctx.arc(centerX, centerY, radius, currentAngle + spacing / 2, endAngle - spacing / 2);
            this.ctx.closePath();

            this.ctx.fillStyle = backgroundColor;
            this.ctx.fill();

            if (borderWidth > 0) {
                this.ctx.strokeStyle = borderColor;
                this.ctx.lineWidth = borderWidth;
                this.ctx.stroke();
            }

            this.ctx.restore();

            this.dataPoints.push({
                type: 'arc',
                datasetIndex: 0,
                index: index,
                x: centerX,
                y: centerY,
                radius: radius,
                outerRadius: radius,
                innerRadius: 0,
                startAngle: currentAngle,
                endAngle: endAngle,
                value: value,
                label: labels[index],
                backgroundColor: backgroundColor
            });

            currentAngle = endAngle;
        });

        // ADD THIS LINE
        this._drawChartLabels();
    }

    _drawChartLabels() {
        if (!this.options.plugins || !this.options.plugins.datalabels || !this.options.plugins.datalabels.display) {
            return;
        }

        if (this.chartType !== 'pie' && this.chartType !== 'doughnut' && this.chartType !== 'polarArea') {
            return;
        }

        const labelConfig = this.options.plugins.datalabels;
        const dataset = this.data.datasets[0];
        const data = dataset.data || [];
        const labels = this.data.labels || [];
        const total = data.reduce((sum, val) => sum + (val || 0), 0);

        this.ctx.save();

        this.dataPoints.forEach((point, index) => {
            if (point.type !== 'arc') return;

            const value = data[index];
            if (value === null || value === undefined || value === 0) return;

            const percentage = ((value / total) * 100).toFixed(1);

            // Calculate label position
            const midAngle = (point.startAngle + point.endAngle) / 2;
            const innerRadius = point.innerRadius || 0;
            const outerRadius = point.outerRadius || point.radius;

            // Position label between inner and outer radius
            const labelRadius = innerRadius + (outerRadius - innerRadius) * 0.6;

            const x = point.x + Math.cos(midAngle) * labelRadius;
            const y = point.y + Math.sin(midAngle) * labelRadius;

            // Extract emoji from label (assumes format: "😊 Happy")
            const labelText = labels[index] || '';
            const emojiMatch = labelText.match(/[\u{1F300}-\u{1F9FF}]/u);
            const emoji = emojiMatch ? emojiMatch[0] : '';

            // Determine what to display
            let displayText = '';
            let showEmoji = labelConfig.showEmoji !== false; // Default true
            let showPercentage = labelConfig.showPercentage === true; // Default false
            let showValue = labelConfig.showValue === true; // Default false

            if (labelConfig.formatter) {
                displayText = labelConfig.formatter(value, {
                    percentage,
                    label: labelText,
                    emoji: emoji,
                    dataIndex: index
                });
            } else {
                // Build display text based on configuration
                const parts = [];

                if (showPercentage) {
                    parts.push(`${percentage}%`);
                }
                if (showValue) {
                    parts.push(String(value));
                }

                displayText = parts.join(' ');
            }

            // Skip if slice is too small (optional threshold)
            const minPercentage = labelConfig.minPercentage || 0;
            if (parseFloat(percentage) < minPercentage) {
                return;
            }

            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';

            // Draw emoji
            if (showEmoji && emoji) {
                const emojiSize = labelConfig.emojiSize || 24;
                this.ctx.font = `${emojiSize}px Arial`;

                let emojiY = y;

                // If we're showing text too, offset the emoji
                if (displayText) {
                    emojiY = y - emojiSize / 2 - 2;
                }

                this.ctx.fillText(emoji, x, emojiY);
            }

            // Draw additional text (percentage/value) if specified
            if (displayText) {
                const textSize = labelConfig.textSize || 12;
                const textFont = labelConfig.textFont || 'Arial';
                const textWeight = labelConfig.textWeight || 'normal';

                this.ctx.font = `${textWeight} ${textSize}px ${textFont}`;

                let textY = y;

                // If we showed emoji above, offset text below
                if (showEmoji && emoji) {
                    const emojiSize = labelConfig.emojiSize || 24;
                    textY = y + emojiSize / 2 + textSize / 2 + 2;
                }

                // Draw text background if specified
                if (labelConfig.textBackgroundColor) {
                    const textWidth = this.ctx.measureText(displayText).width;
                    const padding = 4;

                    this.ctx.fillStyle = labelConfig.textBackgroundColor;
                    this.ctx.fillRect(
                        x - textWidth / 2 - padding,
                        textY - textSize / 2 - padding,
                        textWidth + padding * 2,
                        textSize + padding * 2
                    );
                }

                // Draw text
                this.ctx.fillStyle = labelConfig.textColor || '#ffffff';
                this.ctx.fillText(displayText, x, textY);
            }
        });

        this.ctx.restore();
    }


    renderDoughnutChart(data, options = {}) {
        this.data = data;
        this.chartType = 'doughnut';
        this.options = this._mergeOptions(this.options, options);

        if (this.options.animation.duration > 0) {
            this._animate((progress) => {
                this.clear();
                this._calculateChartArea();
                this._drawTitle();
                this._drawSubtitle();
                this._drawLegend();
                this._renderDoughnutChart(progress);
                this._drawTooltip();
            });
        } else {
            this.render();
        }
    }

    _renderDoughnutChart(progress = 1) {
        if (!this.data || !this.data.datasets || !this.data.datasets[0]) return;

        const chartArea = this.chartArea;
        const dataset = this.data.datasets[0];
        const data = dataset.data || [];
        const labels = this.data.labels || [];

        const centerX = chartArea.left + chartArea.width / 2;
        const centerY = chartArea.top + chartArea.height / 2;
        const radius = Math.min(chartArea.width, chartArea.height) / 2 * 0.8;

        const doughnutOptions = this.options.datasets.doughnut;
        const cutout = doughnutOptions.cutout;
        const innerRadius = typeof cutout === 'string'
            ? radius * (parseFloat(cutout) / 100)
            : (cutout || radius * 0.5);

        const total = data.reduce((sum, value) => sum + (value || 0), 0);

        const rotation = (doughnutOptions.rotation || 0) * Math.PI / 180;
        const circumference = (doughnutOptions.circumference || 360) * Math.PI / 180;
        const spacing = doughnutOptions.spacing || 0;

        this.dataPoints = [];

        let currentAngle = rotation;

        data.forEach((value, index) => {
            if (value === null || value === undefined || value <= 0) return;

            const sliceAngle = (value / total) * circumference * progress;
            const endAngle = currentAngle + sliceAngle;

            const backgroundColor = Array.isArray(dataset.backgroundColor)
                ? dataset.backgroundColor[index] || this._getDefaultColor(index)
                : dataset.backgroundColor || this._getDefaultColor(index);

            const borderColor = Array.isArray(dataset.borderColor)
                ? dataset.borderColor[index] || '#fff'
                : dataset.borderColor || '#fff';

            const borderWidth = dataset.borderWidth !== undefined ? dataset.borderWidth : this.options.elements.arc.borderWidth;

            const isHovered = this.hoveredElement &&
                this.hoveredElement.datasetIndex === 0 &&
                this.hoveredElement.index === index;

            const offset = isHovered ? 10 : 0;
            const offsetX = Math.cos((currentAngle + endAngle) / 2) * offset;
            const offsetY = Math.sin((currentAngle + endAngle) / 2) * offset;

            this.ctx.save();
            this.ctx.translate(offsetX, offsetY);

            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, radius, currentAngle + spacing / 2, endAngle - spacing / 2);
            this.ctx.arc(centerX, centerY, innerRadius, endAngle - spacing / 2, currentAngle + spacing / 2, true);
            this.ctx.closePath();

            this.ctx.fillStyle = backgroundColor;
            this.ctx.fill();

            if (borderWidth > 0) {
                this.ctx.strokeStyle = borderColor;
                this.ctx.lineWidth = borderWidth;
                this.ctx.stroke();
            }

            this.ctx.restore();

            this.dataPoints.push({
                type: 'arc',
                datasetIndex: 0,
                index: index,
                x: centerX,
                y: centerY,
                radius: radius,
                outerRadius: radius,
                innerRadius: innerRadius,
                startAngle: currentAngle,
                endAngle: endAngle,
                value: value,
                label: labels[index],
                backgroundColor: backgroundColor
            });

            currentAngle = endAngle;
        });

        // ADD THIS LINE
        this._drawChartLabels();
    }

    renderRadarChart(data, options = {}) {
        this.data = data;
        this.chartType = 'radar';
        this.options = this._mergeOptions(this.options, options);

        if (this.options.animation.duration > 0) {
            this._animate((progress) => {
                this.clear();
                this._calculateChartArea();
                this._drawTitle();
                this._drawSubtitle();
                this._drawLegend();
                this._renderRadarChart(progress);
                this._drawTooltip();
            });
        } else {
            this.render();
        }
    }

    _renderRadarChart(progress = 1) {
        if (!this.data || !this.data.datasets) return;

        const chartArea = this.chartArea;
        const datasets = this.data.datasets;
        const labels = this.data.labels || [];

        const centerX = chartArea.left + chartArea.width / 2;
        const centerY = chartArea.top + chartArea.height / 2;
        const radius = Math.min(chartArea.width, chartArea.height) / 2 * 0.7;

        const numPoints = labels.length;
        const angleStep = (Math.PI * 2) / numPoints;
        const startAngle = -Math.PI / 2;

        const allValues = [];
        datasets.forEach(dataset => {
            (dataset.data || []).forEach(value => {
                if (value !== null && value !== undefined) {
                    allValues.push(value);
                }
            });
        });

        const maxValue = Math.max(...allValues);
        const numLevels = 5;

        this.ctx.save();

        for (let level = 1; level <= numLevels; level++) {
            this.ctx.beginPath();
            this.ctx.strokeStyle = 'rgba(0,0,0,0.1)';
            this.ctx.lineWidth = 1;

            for (let i = 0; i <= numPoints; i++) {
                const angle = startAngle + i * angleStep;
                const r = (radius / numLevels) * level;
                const x = centerX + Math.cos(angle) * r;
                const y = centerY + Math.sin(angle) * r;

                if (i === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            }

            this.ctx.closePath();
            this.ctx.stroke();

            this.ctx.fillStyle = '#666';
            this.ctx.font = '10px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            const labelValue = (maxValue / numLevels) * level;
            this.ctx.fillText(labelValue.toFixed(0), centerX, centerY - (radius / numLevels) * level);
        }

        for (let i = 0; i < numPoints; i++) {
            const angle = startAngle + i * angleStep;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;

            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY);
            this.ctx.lineTo(x, y);
            this.ctx.strokeStyle = 'rgba(0,0,0,0.1)';
            this.ctx.lineWidth = 1;
            this.ctx.stroke();

            this.ctx.fillStyle = '#666';
            this.ctx.font = '12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';

            const labelX = centerX + Math.cos(angle) * (radius + 20);
            const labelY = centerY + Math.sin(angle) * (radius + 20);
            this.ctx.fillText(labels[i], labelX, labelY);
        }

        this.dataPoints = [];

        datasets.forEach((dataset, datasetIndex) => {
            const data = dataset.data || [];
            const borderColor = dataset.borderColor || this._getDefaultColor(datasetIndex);
            const backgroundColor = dataset.backgroundColor || borderColor;
            const borderWidth = dataset.borderWidth !== undefined ? dataset.borderWidth : 2;
            const pointRadius = dataset.pointRadius !== undefined ? dataset.pointRadius : 3;
            const pointBackgroundColor = dataset.pointBackgroundColor || borderColor;
            const fill = dataset.fill !== undefined ? dataset.fill : true;

            const points = data.map((value, index) => {
                const angle = startAngle + index * angleStep;
                const normalizedValue = (value / maxValue) * progress;
                const r = radius * normalizedValue;
                const x = centerX + Math.cos(angle) * r;
                const y = centerY + Math.sin(angle) * r;

                return { x, y, value, index };
            });

            if (fill) {
                this.ctx.beginPath();
                points.forEach((point, index) => {
                    if (index === 0) {
                        this.ctx.moveTo(point.x, point.y);
                    } else {
                        this.ctx.lineTo(point.x, point.y);
                    }
                });
                this.ctx.closePath();

                if (typeof backgroundColor === 'string') {
                    const alpha = backgroundColor.includes('rgba') ? '' : '0.3';
                    this.ctx.fillStyle = backgroundColor.includes('rgba')
                        ? backgroundColor.replace(/[\d.]+\)$/, '0.3)')
                        : backgroundColor + alpha;
                } else {
                    this.ctx.fillStyle = backgroundColor;
                }

                this.ctx.globalAlpha = 0.3;
                this.ctx.fill();
                this.ctx.globalAlpha = 1;
            }

            this.ctx.beginPath();
            points.forEach((point, index) => {
                if (index === 0) {
                    this.ctx.moveTo(point.x, point.y);
                } else {
                    this.ctx.lineTo(point.x, point.y);
                }
            });
            this.ctx.closePath();
            this.ctx.strokeStyle = borderColor;
            this.ctx.lineWidth = borderWidth;
            this.ctx.stroke();

            points.forEach((point) => {
                const isHovered = this.hoveredElement &&
                    this.hoveredElement.datasetIndex === datasetIndex &&
                    this.hoveredElement.index === point.index;

                const radius = isHovered ? pointRadius * 1.5 : pointRadius;

                this.ctx.beginPath();
                this.ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
                this.ctx.fillStyle = pointBackgroundColor;
                this.ctx.fill();
                this.ctx.strokeStyle = '#fff';
                this.ctx.lineWidth = 2;
                this.ctx.stroke();

                this.dataPoints.push({
                    type: 'point',
                    datasetIndex: datasetIndex,
                    index: point.index,
                    x: point.x,
                    y: point.y,
                    radius: radius,
                    value: point.value,
                    label: labels[point.index],
                    backgroundColor: pointBackgroundColor
                });
            });
        });

        this.ctx.restore();
    }

    renderPolarAreaChart(data, options = {}) {
        this.data = data;
        this.chartType = 'polarArea';
        this.options = this._mergeOptions(this.options, options);

        if (this.options.animation.duration > 0) {
            this._animate((progress) => {
                this.clear();
                this._calculateChartArea();
                this._drawTitle();
                this._drawSubtitle();
                this._drawLegend();
                this._renderPolarAreaChart(progress);
                this._drawTooltip();
            });
        } else {
            this.render();
        }
    }

    _renderPolarAreaChart(progress = 1) {
        if (!this.data || !this.data.datasets || !this.data.datasets[0]) return;

        const chartArea = this.chartArea;
        const dataset = this.data.datasets[0];
        const data = dataset.data || [];
        const labels = this.data.labels || [];

        const centerX = chartArea.left + chartArea.width / 2;
        const centerY = chartArea.top + chartArea.height / 2;
        const maxRadius = Math.min(chartArea.width, chartArea.height) / 2 * 0.8;

        const maxValue = Math.max(...data);

        const polarOptions = this.options.datasets.polarArea;
        const startAngle = (polarOptions.startAngle || 0) * Math.PI / 180;
        const angleStep = (Math.PI * 2) / data.length;

        this.dataPoints = [];

        data.forEach((value, index) => {
            if (value === null || value === undefined) return;

            const currentAngle = startAngle + index * angleStep;
            const endAngle = currentAngle + angleStep;

            const normalizedValue = value / maxValue;
            const radius = maxRadius * normalizedValue * progress;

            const backgroundColor = Array.isArray(dataset.backgroundColor)
                ? dataset.backgroundColor[index] || this._getDefaultColor(index)
                : dataset.backgroundColor || this._getDefaultColor(index);

            const borderColor = Array.isArray(dataset.borderColor)
                ? dataset.borderColor[index] || '#fff'
                : dataset.borderColor || '#fff';

            const borderWidth = dataset.borderWidth !== undefined ? dataset.borderWidth : 2;

            const isHovered = this.hoveredElement &&
                this.hoveredElement.datasetIndex === 0 &&
                this.hoveredElement.index === index;

            const offset = isHovered ? 5 : 0;
            const offsetX = Math.cos((currentAngle + endAngle) / 2) * offset;
            const offsetY = Math.sin((currentAngle + endAngle) / 2) * offset;

            this.ctx.save();
            this.ctx.translate(offsetX, offsetY);

            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY);
            this.ctx.arc(centerX, centerY, radius, currentAngle, endAngle);
            this.ctx.closePath();

            this.ctx.fillStyle = backgroundColor;
            this.ctx.globalAlpha = 0.7;
            this.ctx.fill();
            this.ctx.globalAlpha = 1;

            if (borderWidth > 0) {
                this.ctx.strokeStyle = borderColor;
                this.ctx.lineWidth = borderWidth;
                this.ctx.stroke();
            }

            this.ctx.restore();

            this.dataPoints.push({
                type: 'arc',
                datasetIndex: 0,
                index: index,
                x: centerX,
                y: centerY,
                radius: radius,
                outerRadius: radius,
                innerRadius: 0,
                startAngle: currentAngle,
                endAngle: endAngle,
                value: value,
                label: labels[index],
                backgroundColor: backgroundColor
            });
        });
    }

    renderScatterChart(data, options = {}) {
        this.data = data;
        this.chartType = 'scatter';
        this.options = this._mergeOptions(this.options, options);

        if (this.options.animation.duration > 0) {
            this._animate((progress) => {
                this.clear();
                this._calculateChartArea();
                this._drawTitle();
                this._drawSubtitle();
                this._drawLegend();
                this._renderScatterChart(progress);
                this._drawTooltip();
            });
        } else {
            this.render();
        }
    }

    _renderScatterChart(progress = 1) {
        if (!this.data || !this.data.datasets) return;

        const chartArea = this.chartArea;
        const datasets = this.data.datasets;

        this._drawAxes();

        const xScale = this._getScale('x');
        const yScale = this._getScale('y');

        this.dataPoints = [];

        datasets.forEach((dataset, datasetIndex) => {
            const data = dataset.data || [];
            const pointRadius = dataset.pointRadius !== undefined ? dataset.pointRadius : this.options.elements.point.radius;
            const pointBackgroundColor = dataset.pointBackgroundColor || dataset.backgroundColor || this._getDefaultColor(datasetIndex);
            const pointBorderColor = dataset.pointBorderColor || dataset.borderColor || '#fff';
            const pointBorderWidth = dataset.pointBorderWidth !== undefined ? dataset.pointBorderWidth : this.options.elements.point.borderWidth;

            data.forEach((point, index) => {
                if (!point || point.x === null || point.x === undefined || point.y === null || point.y === undefined) return;

                const x = chartArea.left + ((point.x - xScale.min) / (xScale.max - xScale.min)) * chartArea.width;
                const y = chartArea.bottom - ((point.y - yScale.min) / (yScale.max - yScale.min)) * chartArea.height;

                const isHovered = this.hoveredElement &&
                    this.hoveredElement.datasetIndex === datasetIndex &&
                    this.hoveredElement.index === index;

                const radius = isHovered
                    ? (dataset.pointHoverRadius || this.options.elements.point.hoverRadius)
                    : pointRadius;

                this.ctx.save();
                this.ctx.globalAlpha = progress;

                this.ctx.beginPath();
                this.ctx.arc(x, y, radius, 0, Math.PI * 2);
                this.ctx.fillStyle = pointBackgroundColor;
                this.ctx.fill();

                if (pointBorderWidth > 0) {
                    this.ctx.strokeStyle = pointBorderColor;
                    this.ctx.lineWidth = pointBorderWidth;
                    this.ctx.stroke();
                }

                this.ctx.restore();

                this.dataPoints.push({
                    type: 'point',
                    datasetIndex: datasetIndex,
                    index: index,
                    x: x,
                    y: y,
                    radius: radius,
                    value: point.y,
                    xValue: point.x,
                    label: point.label || `(${point.x}, ${point.y})`,
                    backgroundColor: pointBackgroundColor
                });
            });
        });
    }

    renderBubbleChart(data, options = {}) {
        this.data = data;
        this.chartType = 'bubble';
        this.options = this._mergeOptions(this.options, options);

        if (this.options.animation.duration > 0) {
            this._animate((progress) => {
                this.clear();
                this._calculateChartArea();
                this._drawTitle();
                this._drawSubtitle();
                this._drawLegend();
                this._renderBubbleChart(progress);
                this._drawTooltip();
            });
        } else {
            this.render();
        }
    }

    _renderBubbleChart(progress = 1) {
        if (!this.data || !this.data.datasets) return;

        const chartArea = this.chartArea;
        const datasets = this.data.datasets;

        this._drawAxes();

        const xScale = this._getScale('x');
        const yScale = this._getScale('y');

        const allRadii = [];
        datasets.forEach(dataset => {
            (dataset.data || []).forEach(point => {
                if (point && point.r !== null && point.r !== undefined) {
                    allRadii.push(point.r);
                }
            });
        });
        const maxR = Math.max(...allRadii, 1);
        const radiusScale = Math.min(chartArea.width, chartArea.height) / 10 / maxR;

        this.dataPoints = [];

        datasets.forEach((dataset, datasetIndex) => {
            const data = dataset.data || [];
            const backgroundColor = dataset.backgroundColor || this._getDefaultColor(datasetIndex);
            const borderColor = dataset.borderColor || '#fff';
            const borderWidth = dataset.borderWidth !== undefined ? dataset.borderWidth : 2;

            data.forEach((point, index) => {
                if (!point || point.x === null || point.x === undefined ||
                    point.y === null || point.y === undefined ||
                    point.r === null || point.r === undefined) return;

                const x = chartArea.left + ((point.x - xScale.min) / (xScale.max - xScale.min)) * chartArea.width;
                const y = chartArea.bottom - ((point.y - yScale.min) / (yScale.max - yScale.min)) * chartArea.height;
                const radius = Math.max(point.r * radiusScale * progress, 0.1);

                const isHovered = this.hoveredElement &&
                    this.hoveredElement.datasetIndex === datasetIndex &&
                    this.hoveredElement.index === index;

                const finalRadius = Math.max(isHovered ? radius * 1.1 : radius, 0.1);

                this.ctx.save();

                this.ctx.beginPath();
                this.ctx.arc(x, y, finalRadius, 0, Math.PI * 2);

                if (typeof backgroundColor === 'string') {
                    this.ctx.fillStyle = backgroundColor;
                } else if (Array.isArray(backgroundColor)) {
                    this.ctx.fillStyle = backgroundColor[index] || this._getDefaultColor(index);
                }

                this.ctx.globalAlpha = 0.6;
                this.ctx.fill();
                this.ctx.globalAlpha = 1;

                if (borderWidth > 0) {
                    this.ctx.strokeStyle = borderColor;
                    this.ctx.lineWidth = borderWidth;
                    this.ctx.stroke();
                }

                this.ctx.restore();

                this.dataPoints.push({
                    type: 'bubble',
                    datasetIndex: datasetIndex,
                    index: index,
                    x: x,
                    y: y,
                    radius: finalRadius,
                    value: point.y,
                    xValue: point.x,
                    rValue: point.r,
                    label: point.label || `(${point.x}, ${point.y}, ${point.r})`,
                    backgroundColor: backgroundColor
                });
            });
        });
    }

    _createGradient(gradientConfig, x, y, width, height) {
        let gradient;

        if (gradientConfig.type === 'linear') {
            const x0 = x + width * (gradientConfig.x0 || 0);
            const y0 = y + height * (gradientConfig.y0 || 0);
            const x1 = x + width * (gradientConfig.x1 || 0);
            const y1 = y + height * (gradientConfig.y1 || 1);

            gradient = this.ctx.createLinearGradient(x0, y0, x1, y1);
        } else if (gradientConfig.type === 'radial') {
            const cx = x + width * (gradientConfig.cx || 0.5);
            const cy = y + height * (gradientConfig.cy || 0.5);
            const r0 = Math.min(width, height) * (gradientConfig.r0 || 0);
            const r1 = Math.min(width, height) * (gradientConfig.r1 || 0.5);

            gradient = this.ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
        } else {
            return gradientConfig.colors[0] || '#000';
        }

        gradientConfig.colors.forEach((colorStop, index) => {
            const offset = gradientConfig.offsets ? gradientConfig.offsets[index] : index / (gradientConfig.colors.length - 1);
            gradient.addColorStop(offset, colorStop);
        });

        return gradient;
    }

    update(data, options) {
        if (data) {
            this.data = data;
        }

        if (options) {
            this.options = this._mergeOptions(this.options, options);
        }

        this.render();
    }

    destroy() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }

        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
        }

        this.canvas.removeEventListener('mousemove', this._handleEvent);
        this.canvas.removeEventListener('mouseout', this._handleEvent);
        this.canvas.removeEventListener('click', this._handleEvent);
        this.canvas.removeEventListener('touchstart', this._handleEvent);
        this.canvas.removeEventListener('touchmove', this._handleEvent);

        this.clear();
    }

    reset() {
        this.hoveredElement = null;
        this.selectedElement = null;
        this.tooltip = null;
        this.dataPoints = [];
        this.animationProgress = 0;
        this.clear();
    }

    getDatasetAtEvent(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const element = this._getElementAtEvent(x, y);
        return element ? [element] : [];
    }

    getElementsAtEvent(event) {
        return this.getDatasetAtEvent(event);
    }

    toBase64Image(type = 'image/png', quality = 1) {
        return this.canvas.toDataURL(type, quality);
    }

    downloadImage(filename = 'chart.png', type = 'image/png', quality = 1) {
        const dataUrl = this.toBase64Image(type, quality);
        const link = document.createElement('a');
        link.download = filename;
        link.href = dataUrl;
        link.click();
    }

    resize(width, height) {
        if (width) this.canvas.width = width * this.pixelRatio;
        if (height) this.canvas.height = height * this.pixelRatio;

        if (width) this.canvas.style.width = `${width}px`;
        if (height) this.canvas.style.height = `${height}px`;

        this.ctx.scale(this.pixelRatio, this.pixelRatio);

        // Only render if we have data
        if (this.data && this.chartType) {
            this.render();
        }
    }

    setActiveElements(elements) {
        this.selectedElement = elements[0] || null;
        this.render();
    }

    getActiveElements() {
        return this.selectedElement ? [this.selectedElement] : [];
    }

    on(eventName, callback) {
        if (!this.events[eventName]) {
            this.events[eventName] = [];
        }
        this.events[eventName].push(callback);
    }

    off(eventName, callback) {
        if (!this.events[eventName]) return;

        if (callback) {
            this.events[eventName] = this.events[eventName].filter(cb => cb !== callback);
        } else {
            this.events[eventName] = [];
        }
    }

    emit(eventName, ...args) {
        if (!this.events[eventName]) return;

        this.events[eventName].forEach(callback => {
            callback(...args);
        });
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChartFusionJS;
}

if (typeof window !== 'undefined') {
    window.ChartFusionJS = ChartFusionJS;
}
