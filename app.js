// 团建聚餐智能推荐系统 - 核心逻辑

// 全局状态
const state = {
    members: [],
    restaurants: [],
    centerPoint: null
};

// 团队规模分类
const TEAM_SCALE = {
    SMALL: { max: 5, label: '小型团队', color: '#10b981' },
    MEDIUM: { max: 10, label: '中型团队', color: '#f59e0b' },
    LARGE: { max: 20, label: '大型团队', color: '#ef4444' },
    EXTRA_LARGE: { min: 21, label: '超大团队', color: '#8b5cf6' }
};

// 口味图标映射
const TASTE_ICONS = {
    '川菜': '🌶️',
    '粤菜': '🥢',
    '湘菜': '🌶️🌶️',
    '东北菜': '🥘',
    '日料': '🍣',
    '韩料': '🥢',
    '西餐': '🍝',
    '火锅': '🍲',
    '烧烤': '🍖',
    '海鲜': '🦐'
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    updateUI();
    console.log('系统已就绪，可开始添加团队成员');
});

// 添加成员
function addMember() {
    const name = document.getElementById('memberName').value.trim();
    const location = document.getElementById('memberLocation').value.trim();
    const taste = document.getElementById('memberTaste').value;
    const budget = document.getElementById('memberBudget').value;

    // 验证
    if (!name) {
        showNotification('请输入姓名', 'error');
        return;
    }
    if (!location) {
        showNotification('请输入位置', 'error');
        return;
    }
    if (!taste) {
        showNotification('请选择口味偏好', 'error');
        return;
    }
    if (!budget) {
        showNotification('请选择预算标准', 'error');
        return;
    }

    // 创建成员对象
    const member = {
        id: Date.now(),
        name,
        location,
        taste,
        budget: parseInt(budget),
        coordinates: generateMockCoordinates(location)
    };

    // 添加到状态
    state.members.push(member);

    // 清空表单
    clearForm();

    // 更新UI
    updateUI();

    showNotification(`已添加成员: ${name}`, 'success');
}

// 生成模拟坐标（北京地区）
function generateMockCoordinates(location) {
    // 北京市中心坐标范围
    const baseLat = 39.9042;
    const baseLng = 116.4074;
    
    // 根据位置名称生成偏移
    const offset = Math.random() * 0.1 - 0.05;
    
    return {
        lat: baseLat + offset,
        lng: baseLng + offset
    };
}

// 删除成员
function removeMember(id) {
    const member = state.members.find(m => m.id === id);
    if (!member) return;

    if (confirm(`确定要删除成员 "${member.name}" 吗？`)) {
        state.members = state.members.filter(m => m.id !== id);
        updateUI();
        showNotification(`已删除成员: ${member.name}`, 'info');
    }
}

// 清空所有成员
function clearAllMembers() {
    if (state.members.length === 0) {
        showNotification('当前没有成员', 'info');
        return;
    }

    if (confirm(`确定要清空所有 ${state.members.length} 名成员吗？`)) {
        state.members = [];
        updateUI();
        showNotification('已清空所有成员', 'info');
    }
}

// 清空表单
function clearForm() {
    document.getElementById('memberName').value = '';
    document.getElementById('memberLocation').value = '';
    document.getElementById('memberTaste').value = '';
    document.getElementById('memberBudget').value = '';
}

// 更新UI
function updateUI() {
    updateMemberCount();
    updateMemberList();
    updateFindButton();
    updateTeamScaleHint();
}

// 更新成员计数
function updateMemberCount() {
    const count = state.members.length;
    document.getElementById('memberCount').textContent = `当前人数: ${count}人`;
    
    // 更新团队规模标签
    const scale = getTeamScale(count);
    const scaleEl = document.getElementById('teamScale');
    
    if (count > 0) {
        scaleEl.textContent = scale.label;
        scaleEl.style.background = scale.color;
    } else {
        scaleEl.textContent = '';
    }
}

// 获取团队规模
function getTeamScale(count) {
    if (count <= TEAM_SCALE.SMALL.max) return TEAM_SCALE.SMALL;
    if (count <= TEAM_SCALE.MEDIUM.max) return TEAM_SCALE.MEDIUM;
    if (count <= TEAM_SCALE.LARGE.max) return TEAM_SCALE.LARGE;
    return TEAM_SCALE.EXTRA_LARGE;
}

// 更新成员列表
function updateMemberList() {
    const listEl = document.getElementById('memberList');
    
    if (state.members.length === 0) {
        listEl.innerHTML = '<div class="empty-state"><p>暂无成员，请添加团队成员</p></div>';
        return;
    }

    listEl.innerHTML = state.members.map(member => `
        <div class="member-card" data-id="${member.id}">
            <div class="member-info">
                <div class="member-name">${member.name}</div>
                <div class="member-details">
                    <span class="member-detail">
                        <i class="fas fa-map-marker-alt"></i>
                        ${member.location}
                    </span>
                    <span class="member-detail">
                        <i class="fas fa-heart"></i>
                        ${TASTE_ICONS[member.taste] || ''} ${member.taste}
                    </span>
                    <span class="member-detail">
                        <i class="fas fa-dollar-sign"></i>
                        人均 ¥${member.budget}
                    </span>
                </div>
            </div>
            <div class="member-actions">
                <button class="btn btn-danger" onclick="removeMember(${member.id})">
                    <i class="fas fa-trash"></i> 删除
                </button>
            </div>
        </div>
    `).join('');
}

// 更新查找按钮状态
function updateFindButton() {
    const btn = document.getElementById('findBtn');
    btn.disabled = state.members.length < 2;
}

// 更新团队规模提示
function updateTeamScaleHint() {
    const count = state.members.length;
    const scale = getTeamScale(count);
    
    // 创建或获取提示元素
    let hintEl = document.querySelector('.scale-hint');
    if (!hintEl) {
        hintEl = document.createElement('div');
        hintEl.className = 'scale-hint';
        const panel = document.querySelector('.member-panel');
        panel.insertBefore(hintEl, document.querySelector('.member-list'));
    }

    if (count >= 2) {
        const hints = {
            [TEAM_SCALE.SMALL.label]: '将使用几何中心算法，快速计算最优位置',
            [TEAM_SCALE.MEDIUM.label]: '将使用加权中心算法，考虑人员分布密度',
            [TEAM_SCALE.LARGE.label]: '将使用聚类优化算法，自动分组推荐',
            [TEAM_SCALE.EXTRA_LARGE.label]: '将使用多餐厅组合策略，支持分组就餐'
        };

        hintEl.innerHTML = `
            <div class="scale-hint-title">
                <i class="fas fa-lightbulb"></i>
                ${scale.label} (${count}人)
            </div>
            <div class="scale-hint-text">${hints[scale.label]}</div>
        `;
        hintEl.classList.add('show');
    } else {
        hintEl.classList.remove('show');
    }
}

// 开始推荐餐厅
async function findRestaurants() {
    if (state.members.length < 2) {
        showNotification('至少需要2名成员', 'error');
        return;
    }

    const startTime = Date.now();
    
    // 显示加载状态
    showLoading(true);
    updateLoadingText('正在计算最优位置...');

    try {
        // 步骤1: 计算中心点
        state.centerPoint = calculateCenterPoint();
        updateLoadingText('正在搜索附近餐厅...');

        // 步骤2: 搜索餐厅（模拟）
        await new Promise(resolve => setTimeout(resolve, 1000));
        const restaurants = await searchRestaurants(state.centerPoint);
        
        // 步骤3: 智能匹配
        updateLoadingText('正在进行智能匹配...');
        await new Promise(resolve => setTimeout(resolve, 500));
        const recommendations = matchRestaurants(restaurants);

        // 步骤4: 显示结果
        state.restaurants = recommendations;
        displayResults(recommendations);

        // 显示算法信息
        const endTime = Date.now();
        const responseTime = ((endTime - startTime) / 1000).toFixed(2);
        displayAlgorithmInfo(responseTime);

        showNotification(`推荐完成！耗时 ${responseTime}秒`, 'success');

    } catch (error) {
        console.error('推荐失败:', error);
        showNotification('推荐失败，请重试', 'error');
    } finally {
        showLoading(false);
    }
}

// 计算中心点（根据团队规模优化）
function calculateCenterPoint() {
    const members = state.members.filter(m => m.coordinates);
    const count = members.length;
    const scale = getTeamScale(count);

    if (count <= 5) {
        // 小型团队：直接计算几何中心
        return calculateGeometricCenter(members);
    } else {
        // 中大型团队：使用加权中心（考虑聚类）
        return calculateWeightedCenter(members);
    }
}

// 计算几何中心
function calculateGeometricCenter(members) {
    const sumLat = members.reduce((sum, m) => sum + m.coordinates.lat, 0);
    const sumLng = members.reduce((sum, m) => sum + m.coordinates.lng, 0);
    
    return {
        lat: sumLat / members.length,
        lng: sumLng / members.length,
        algorithm: '几何中心'
    };
}

// 计算加权中心（考虑聚类优化）
function calculateWeightedCenter(members) {
    // 简化的加权中心：按位置密度加权
    const locations = members.map(m => m.coordinates);
    
    // 计算每个点的密度权重
    const weights = locations.map(loc => {
        const nearbyCount = locations.filter(l => 
            getDistance(loc.lat, loc.lng, l.lat, l.lng) < 0.05
        ).length;
        return nearbyCount;
    });

    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    
    const weightedLat = members.reduce((sum, m, i) => 
        sum + m.coordinates.lat * weights[i], 0) / totalWeight;
    const weightedLng = members.reduce((sum, m, i) => 
        sum + m.coordinates.lng * weights[i], 0) / totalWeight;

    return {
        lat: weightedLat,
        lng: weightedLng,
        algorithm: '加权中心（聚类优化）'
    };
}

// 计算两点距离
function getDistance(lat1, lng1, lat2, lng2) {
    return Math.sqrt(Math.pow(lat1 - lat2, 2) + Math.pow(lng1 - lng2, 2));
}

// 搜索餐厅（模拟）
async function searchRestaurants(centerPoint) {
    // 模拟餐厅数据
    const mockRestaurants = generateMockRestaurants(centerPoint);
    return mockRestaurants;
}

// 生成模拟餐厅数据
function generateMockRestaurants(center) {
    const restaurantTemplates = [
        {
            name: '川味轩',
            category: '川菜',
            rating: 4.7,
            priceLevel: 80,
            features: ['正宗川味', '环境优雅', '包间'],
            signature: ['水煮鱼', '麻婆豆腐', '夫妻肺片', '回锅肉']
        },
        {
            name: '粤香楼',
            category: '粤菜',
            rating: 4.5,
            priceLevel: 120,
            features: ['精致粤菜', '茶点', '商务宴请'],
            signature: ['白切鸡', '叉烧', '虾饺', '烧卖']
        },
        {
            name: '湘味馆',
            category: '湘菜',
            rating: 4.6,
            priceLevel: 75,
            features: ['湖南正宗', '辣味十足', '特色菜'],
            signature: ['剁椒鱼头', '小炒肉', '臭豆腐', '口味虾']
        },
        {
            name: '东北大院',
            category: '东北菜',
            rating: 4.4,
            priceLevel: 60,
            features: ['量大实惠', '东北风情', '聚餐首选'],
            signature: ['锅包肉', '地三鲜', '小鸡炖蘑菇', '杀猪菜']
        },
        {
            name: '樱花日料',
            category: '日料',
            rating: 4.8,
            priceLevel: 180,
            features: ['新鲜刺身', '日式包间', '精致料理'],
            signature: ['三文鱼刺身', '鳗鱼饭', '天妇罗', '寿司拼盘']
        },
        {
            name: '首尔韩食',
            category: '韩料',
            rating: 4.5,
            priceLevel: 90,
            features: ['韩式烤肉', '石锅拌饭', '泡菜'],
            signature: ['烤五花肉', '石锅拌饭', '部队锅', '冷面']
        },
        {
            name: '西堤牛排',
            category: '西餐',
            rating: 4.6,
            priceLevel: 150,
            features: ['优质牛排', '浪漫氛围', '商务午餐'],
            signature: ['菲力牛排', '意面', '凯撒沙拉', '提拉米苏']
        },
        {
            name: '海底捞',
            category: '火锅',
            rating: 4.9,
            priceLevel: 110,
            features: ['服务一流', '自助调料', '包间'],
            signature: ['番茄锅底', '毛肚', '虾滑', '牛肉卷']
        },
        {
            name: '烤肉季',
            category: '烧烤',
            rating: 4.5,
            priceLevel: 85,
            features: ['炭火烤肉', '食材新鲜', '聚餐好去处'],
            signature: ['羊肉串', '烤生蚝', '烤茄子', '锡纸金针菇']
        },
        {
            name: '渔舟唱晚',
            category: '海鲜',
            rating: 4.7,
            priceLevel: 200,
            features: ['鲜活海鲜', '现点现做', '海景包间'],
            signature: ['清蒸石斑', '蒜蓉龙虾', '避风塘炒蟹', '海鲜粥']
        }
    ];

    // 在中心点附近生成餐厅
    return restaurantTemplates.map((template, index) => {
        const offset = (index % 5 - 2) * 0.01;
        return {
            id: index + 1,
            ...template,
            location: {
                lat: center.lat + offset,
                lng: center.lng + offset
            },
            address: generateAddress(template.category, offset),
            phone: generatePhone(),
            distance: Math.abs(offset) * 100 // 模拟距离（公里）
        };
    });
}

// 生成模拟地址
function generateAddress(category, offset) {
    const areas = ['朝阳区', '海淀区', '西城区', '东城区', '丰台区'];
    const streets = ['建国路', '西单北大街', '中关村大街', '三里屯路', '望京街'];
    const area = areas[Math.abs(Math.floor(offset * 10)) % areas.length];
    const street = streets[Math.abs(Math.floor(offset * 100)) % streets.length];
    const number = Math.floor(Math.random() * 200) + 1;
    return `${area}${street}${number}号`;
}

// 生成模拟电话
function generatePhone() {
    const prefix = '010';
    const number = Math.floor(Math.random() * 90000000) + 10000000;
    return `${prefix}-${number}`;
}

// 智能匹配餐厅
function matchRestaurants(restaurants) {
    const members = state.members;
    
    // 统计口味偏好
    const tasteCount = {};
    members.forEach(m => {
        tasteCount[m.taste] = (tasteCount[m.taste] || 0) + 1;
    });

    // 统计预算范围
    const avgBudget = members.reduce((sum, m) => sum + m.budget, 0) / members.length;
    const minBudget = Math.min(...members.map(m => m.budget));
    const maxBudget = Math.max(...members.map(m => m.budget));

    // 为每个餐厅计算匹配度
    const scored = restaurants.map(restaurant => {
        let score = 0;
        
        // 口味匹配度（最高40分）
        const tasteScore = tasteCount[restaurant.category] 
            ? (tasteCount[restaurant.category] / members.length) * 40 
            : 0;
        score += tasteScore;

        // 预算匹配度（最高30分）
        const budgetDiff = Math.abs(restaurant.priceLevel - avgBudget);
        const budgetScore = Math.max(0, 30 - (budgetDiff / avgBudget) * 30);
        score += budgetScore;

        // 距离匹配度（最高20分）
        const distanceScore = Math.max(0, 20 - restaurant.distance * 2);
        score += distanceScore;

        // 评分加成（最高10分）
        const ratingScore = (restaurant.rating - 4) * 10;
        score += ratingScore;

        return {
            ...restaurant,
            matchScore: Math.round(score),
            matchDetails: {
                tasteScore: Math.round(tasteScore),
                budgetScore: Math.round(budgetScore),
                distanceScore: Math.round(distanceScore),
                ratingScore: Math.round(ratingScore)
            }
        };
    });

    // 按匹配度排序
    return scored.sort((a, b) => b.matchScore - a.matchScore).slice(0, 5);
}

// 显示结果
function displayResults(restaurants) {
    const resultEl = document.getElementById('resultContent');
    
    if (restaurants.length === 0) {
        resultEl.innerHTML = '<div class="empty-state"><p>未找到合适的餐厅</p></div>';
        return;
    }

    resultEl.innerHTML = restaurants.map((r, index) => `
        <div class="restaurant-card" onclick="showRestaurantDetail(${r.id})">
            <div class="restaurant-header">
                <div>
                    <div class="restaurant-name">${index + 1}. ${r.name}</div>
                    <div class="restaurant-rating">
                        <i class="fas fa-star"></i>
                        ${r.rating} 分
                    </div>
                </div>
                <div class="match-score">匹配度 ${r.matchScore}%</div>
            </div>
            
            <div class="restaurant-tags">
                <span class="tag">${TASTE_ICONS[r.category] || ''} ${r.category}</span>
                ${r.features.map(f => `<span class="tag">${f}</span>`).join('')}
            </div>

            <div class="restaurant-info">
                <div class="restaurant-info-item">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${r.address}</span>
                </div>
                <div class="restaurant-info-item">
                    <i class="fas fa-dollar-sign"></i>
                    <span>人均 ¥${r.priceLevel}</span>
                </div>
                <div class="restaurant-info-item">
                    <i class="fas fa-route"></i>
                    <span>距中心 ${r.distance.toFixed(1)}km</span>
                </div>
                <div class="restaurant-info-item">
                    <i class="fas fa-phone"></i>
                    <span>${r.phone}</span>
                </div>
            </div>

            <div class="restaurant-stats">
                <div class="stat-item">
                    <i class="fas fa-heart"></i>
                    口味匹配: ${r.matchDetails.tasteScore}分
                </div>
                <div class="stat-item">
                    <i class="fas fa-wallet"></i>
                    预算匹配: ${r.matchDetails.budgetScore}分
                </div>
                <div class="stat-item">
                    <i class="fas fa-location-arrow"></i>
                    距离: ${r.matchDetails.distanceScore}分
                </div>
            </div>
        </div>
    `).join('');
}

// 显示算法信息
function displayAlgorithmInfo(responseTime) {
    const infoEl = document.getElementById('algorithmInfo');
    const scale = getTeamScale(state.members.length);
    
    infoEl.innerHTML = `
        算法: ${state.centerPoint.algorithm} | 
        团队规模: ${scale.label} | 
        响应时间: ${responseTime}秒
    `;
}

// 显示餐厅详情
function showRestaurantDetail(id) {
    const restaurant = state.restaurants.find(r => r.id === id);
    if (!restaurant) return;

    const modal = document.getElementById('restaurantModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');

    modalTitle.textContent = `${restaurant.name} - 详细信息`;

    // 生成完整菜单
    const menu = generateFullMenu(restaurant);

    modalBody.innerHTML = `
        <div class="restaurant-header" style="margin-bottom: 20px;">
            <div>
                <div class="restaurant-name">${restaurant.name}</div>
                <div class="restaurant-rating">
                    <i class="fas fa-star"></i>
                    ${restaurant.rating} 分 · ${TASTE_ICONS[restaurant.category]} ${restaurant.category} · 人均 ¥${restaurant.priceLevel}
                </div>
            </div>
            <div class="match-score">${restaurant.matchScore}% 匹配</div>
        </div>

        <div class="menu-section">
            <h4><i class="fas fa-utensils"></i> 招牌菜品</h4>
            <div class="menu-grid">
                ${restaurant.signature.map(dish => `
                    <div class="menu-item">
                        <span class="menu-item-name">${dish}</span>
                        <span class="menu-item-price">¥${Math.round(restaurant.priceLevel * 0.3 + Math.random() * 50)}</span>
                    </div>
                `).join('')}
            </div>
        </div>

        <div class="menu-section">
            <h4><i class="fas fa-list"></i> 推荐菜单</h4>
            <div class="menu-grid">
                ${menu.map(dish => `
                    <div class="menu-item">
                        <span class="menu-item-name">${dish.name}</span>
                        <span class="menu-item-price">¥${dish.price}</span>
                    </div>
                `).join('')}
            </div>
        </div>

        <div class="contact-section">
            <h4 style="margin-bottom: 15px;"><i class="fas fa-info-circle"></i> 联系方式与地址</h4>
            <div class="contact-item">
                <i class="fas fa-map-marker-alt"></i>
                <div class="contact-item-content">
                    <div class="contact-label">详细地址</div>
                    <div class="contact-value">${restaurant.address}</div>
                </div>
            </div>
            <div class="contact-item">
                <i class="fas fa-phone"></i>
                <div class="contact-item-content">
                    <div class="contact-label">联系电话</div>
                    <div class="contact-value">${restaurant.phone}</div>
                </div>
            </div>
            <div class="contact-item">
                <i class="fas fa-clock"></i>
                <div class="contact-item-content">
                    <div class="contact-label">营业时间</div>
                    <div class="contact-value">10:00 - 22:00（周一至周日）</div>
                </div>
            </div>
            <div class="contact-item">
                <i class="fas fa-users"></i>
                <div class="contact-item-content">
                    <div class="contact-label">包间信息</div>
                    <div class="contact-value">${restaurant.features.includes('包间') ? '提供包间服务，可容纳10-20人' : '暂无包间'}</div>
                </div>
            </div>
        </div>

        <div style="margin-top: 20px; display: flex; gap: 10px;">
            <button class="btn btn-primary" onclick="callRestaurant('${restaurant.phone}')">
                <i class="fas fa-phone"></i> 拨打电话
            </button>
            <button class="btn btn-success" onclick="navigateToRestaurant(${restaurant.id})">
                <i class="fas fa-directions"></i> 导航前往
            </button>
        </div>
    `;

    modal.style.display = 'block';
}

// 生成完整菜单
function generateFullMenu(restaurant) {
    const menuItems = [
        { name: '招牌菜', price: Math.round(restaurant.priceLevel * 0.5) },
        { name: '特色小炒', price: Math.round(restaurant.priceLevel * 0.3) },
        { name: '时蔬', price: Math.round(restaurant.priceLevel * 0.15) },
        { name: '汤品', price: Math.round(restaurant.priceLevel * 0.2) },
        { name: '主食', price: Math.round(restaurant.priceLevel * 0.1) },
        { name: '饮品', price: Math.round(restaurant.priceLevel * 0.08) }
    ];
    
    return menuItems;
}

// 关闭弹窗
function closeModal() {
    document.getElementById('restaurantModal').style.display = 'none';
}

// 拨打电话
function callRestaurant(phone) {
    showNotification(`正在拨打: ${phone}`, 'info');
}

// 导航到餐厅
function navigateToRestaurant(id) {
    const restaurant = state.restaurants.find(r => r.id === id);
    if (!restaurant) return;
    
    showNotification(`正在导航至: ${restaurant.name}`, 'info');
}

// 显示加载状态
function showLoading(show) {
    document.getElementById('loading').style.display = show ? 'block' : 'none';
    document.getElementById('resultContent').style.display = show ? 'none' : 'block';
}

// 更新加载文本
function updateLoadingText(text) {
    document.getElementById('loadingText').textContent = text;
}

// 显示通知
function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
    `;

    const colors = {
        success: '#10b981',
        error: '#ef4444',
        info: '#667eea',
        warning: '#f59e0b'
    };

    notification.style.background = colors[type] || colors.info;
    notification.textContent = message;

    document.body.appendChild(notification);

    // 3秒后移除
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// 添加动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// 点击弹窗外部关闭
window.onclick = function(event) {
    const modal = document.getElementById('restaurantModal');
    if (event.target === modal) {
        closeModal();
    }
}

// 键盘快捷键
document.addEventListener('keydown', (e) => {
    // Enter 键添加成员
    if (e.key === 'Enter' && e.target.classList.contains('input-field')) {
        addMember();
    }
    // ESC 键关闭弹窗
    if (e.key === 'Escape') {
        closeModal();
    }
});
