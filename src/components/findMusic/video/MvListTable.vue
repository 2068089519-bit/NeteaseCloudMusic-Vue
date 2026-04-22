<template>
    <el-container class="mv-container">
        <el-header class="mv-header">
            <div class="header-content">
                <span class="section-title">MV</span>
            </div>
            
            <!--筛选标签区域-->
            <div class="filter-section">
                <div class="filter-row">
                    <span class="filter-label">地区:</span>
                    <div class="filter-tags">
                        <span 
                            v-for="(item,index) in areas" 
                            :key="item.id"
                            class="filter-tag"
                            :class="{ active: queryInfo.area === item.name }"
                            @click="changeAreas(item.id, item.name)">
                            {{item.name}}
                        </span>
                    </div>
                </div>
                
                <div class="filter-row">
                    <span class="filter-label">分类:</span>
                    <div class="filter-tags">
                        <span 
                            v-for="(item,index) in types" 
                            :key="item.id"
                            class="filter-tag"
                            :class="{ active: queryInfo.type === item.name }"
                            @click="changeTypes(item.id, item.name)">
                            {{item.name}}
                        </span>
                    </div>
                </div>
                
                <div class="filter-row">
                    <span class="filter-label">排序:</span>
                    <div class="filter-tags">
                        <span 
                            v-for="(item,index) in order" 
                            :key="item.id"
                            class="filter-tag"
                            :class="{ active: queryInfo.order === item.name }"
                            @click="changeOrder(item.id, item.name)">
                            {{item.name}}
                        </span>
                    </div>
                </div>
            </div>
        </el-header>

        <el-main class="mv-main">
            <!--加载状态-->
            <div v-if="loading" class="loading-container">
                <div class="loading-content">
                    <i class="el-icon-loading" style="font-size: 50px;color: #c62f2f;"></i>
                    <p class="loading-text">加载中...</p>
                </div>
            </div>
            <!--空状态-->
            <div v-else-if="mvList.length === 0" class="empty-container">
                <el-card class="empty-card">
                    <div class="empty-content">
                        <i class="el-icon-video-camera" style="font-size: 64px;color: #909399;"></i>
                        <p class="empty-title">暂无MV内容</p>
                        <p class="empty-desc">请尝试切换其他分类或稍后再试</p>
                        <el-button type="primary" size="large" @click="getMvList">
                            <i class="el-icon-refresh"></i> 重新加载
                        </el-button>
                    </div>
                </el-card>
            </div>
            <!--MV列表-->
            <div v-else class="mv-list">
                <div 
                    v-for="(item,index) in mvList" 
                    class="mv-card"
                    :key="index"
                    @click="toMvPage(item.id)">
                    <div class="mv-cover">
                        <el-image 
                            :src="item.cover" 
                            fit="cover"
                            class="cover-image">
                            <div slot="placeholder" class="image-slot">
                                <i class="el-icon-picture"></i>
                            </div>
                        </el-image>
                        <div class="play-overlay">
                            <i class="el-icon-video-play" style="font-size: 40px;color: white;"></i>
                        </div>
                        <div class="mv-stats">
                            <span class="stat-item">
                                <i class="el-icon-view"></i>
                                {{formatPlayCount(item.playCount)}}
                            </span>
                            <span class="stat-item duration" v-if="item.duration">
                                <i class="el-icon-time"></i>
                                {{formatDuration(item.duration)}}
                            </span>
                        </div>
                        <div class="mv-badge">
                            <el-tag size="mini" type="danger" effect="dark">MV</el-tag>
                        </div>
                    </div>
                    <div class="mv-info">
                        <h3 class="mv-title">{{item.name}}</h3>
                        <p class="mv-artist">
                            <i class="el-icon-user"></i>
                            {{item.artistName}}
                        </p>
                    </div>
                </div>
            </div>
            <!--分页-->
            <div v-if="mvList.length > 0" class="pagination-container">
                <el-pagination
                    background
                    layout="prev, pager, next"
                    :current-page="currentPage"
                    :page-size="queryInfo.limit"
                    :total="totalCount"
                    @current-change="handleCurrentChange">
                </el-pagination>
            </div>
        </el-main>
    </el-container>
</template>

<script>
    export default {
        name: "MvListTable",
        data() {
            return {
                queryInfo: {
                    type: '全部',
                    area: '全部',
                    order: '上升最快',
                    limit: 12,
                    offset: 0,
                },
                types: [
                    {id: -1, name: '全部'},
                    {id: 1, name: '官方版'},
                    {id: 2, name: '原生'},
                    {id: 3, name: '现场版'},
                    {id: 4, name: '网易出品'}
                ],
                areas: [
                    {id: -1, name: '全部'},
                    {id: 7, name: '内地'},
                    {id: 96, name: '港台'},
                    {id: 8, name: '欧美'},
                    {id: 16, name: '日本'},
                    {id: 0, name: '韩国'}
                ],
                order: [
                    {id: 1, name: '上升最快'},
                    {id: 2, name: '最热'},
                    {id: 3, name: '最新'}
                ],
                mvList: [],
                loading: true,
                currentPage: 1,
                totalCount: 100
            }
        },
        created() {
            this.getMvList()
        },
        methods: {
            getMvList() {
                this.loading = true
                this.$http.get('/mv/all', {params: this.queryInfo}).then(res => {
                    this.mvList = res.data.data || []
                    this.totalCount = this.mvList.length > 0 ? 100 : 0
                    this.loading = false
                }).catch(err => {
                    console.error('获取MV列表失败:', err)
                    this.mvList = []
                    this.loading = false
                })
            },
            handleCurrentChange(newPage) {
                this.currentPage = newPage
                this.queryInfo.offset = (newPage - 1) * this.queryInfo.limit
                this.getMvList();
            },
            changeAreas(areaId, areaName) {
                this.queryInfo.area = areaName
                this.queryInfo.offset = 0
                this.currentPage = 1
                this.getMvList()
            },
            changeTypes(typeId, typeName) {
                this.queryInfo.type = typeName
                this.queryInfo.offset = 0
                this.currentPage = 1
                this.getMvList()
            },
            changeOrder(orderId, orderName) {
                this.queryInfo.order = orderName
                this.queryInfo.offset = 0
                this.currentPage = 1
                this.getMvList()
            },
            toMvPage(id) {
                this.$router.push('/toVideoPage/' + id);
            },
            formatPlayCount(playCount) {
                if (!playCount) return '0'
                if (playCount >= 10000) {
                    return (playCount / 10000).toFixed(0) + '万'
                }
                return playCount.toString()
            },
            formatDuration(seconds) {
                if (!seconds) return '00:00'
                const minutes = Math.floor(seconds / 60)
                const remainingSeconds = seconds % 60
                return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
            }
        }
    }
</script>

<style lang="less" scoped>
.mv-container {
    margin-bottom: 55px;
    min-height: calc(100vh - 200px);
}

.mv-header {
    background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%);
    border-bottom: 1px solid #e8e8e8;
    padding: 20px 0;
    height: auto !important;
}

.header-content {
    margin-bottom: 20px;
}

.section-title {
    font-size: 24px;
    font-weight: 600;
    color: #303133;
    position: relative;
    
    &::after {
        content: '';
        position: absolute;
        bottom: -8px;
        left: 0;
        width: 40px;
        height: 3px;
        background: linear-gradient(90deg, #c62f2f, #ff6b6b);
        border-radius: 2px;
    }
}

.filter-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 15px;
}

.filter-row {
    display: flex;
    align-items: center;
    gap: 10px;
}

.filter-label {
    font-size: 14px;
    color: #606266;
    font-weight: 500;
    min-width: 40px;
}

.filter-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.filter-tag {
    padding: 6px 16px;
    font-size: 13px;
    color: #606266;
    background: #f5f7fa;
    border-radius: 16px;
    cursor: pointer;
    transition: all 0.3s ease;
    border: 1px solid transparent;
    
    &:hover {
        background: #fff;
        color: #c62f2f;
        border-color: #fde2e2;
    }
    
    &.active {
        background: linear-gradient(135deg, #c62f2f, #ff6b6b);
        color: white;
        border-color: transparent;
    }
}

.mv-main {
    padding: 30px 0;
}

.loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
}

.loading-content {
    text-align: center;
}

.loading-text {
    margin-top: 20px;
    font-size: 16px;
    color: #909399;
}

.empty-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
}

.empty-card {
    width: 500px;
    text-align: center;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.empty-content {
    padding: 40px 20px;
}

.empty-title {
    margin-top: 20px;
    font-size: 18px;
    font-weight: 500;
    color: #303133;
}

.empty-desc {
    margin-top: 10px;
    font-size: 14px;
    color: #909399;
}

.mv-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 24px;
    padding: 10px 0;
}

.mv-card {
    cursor: pointer;
    border-radius: 12px;
    overflow: hidden;
    background: white;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;
    
    &:hover {
        transform: translateY(-8px);
        box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
    }
}

.mv-cover {
    position: relative;
    width: 100%;
    padding-top: 56.25%;
    overflow: hidden;
}

.cover-image {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
}

.image-slot {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
    background: #f5f7fa;
    color: #909399;
    font-size: 30px;
}

.play-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.3);
    display: flex;
    justify-content: center;
    align-items: center;
    opacity: 0;
    transition: opacity 0.3s ease;
    
    .mv-card:hover & {
        opacity: 1;
    }
}

.mv-stats {
    position: absolute;
    bottom: 8px;
    left: 8px;
    right: 8px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.stat-item {
    background: rgba(0, 0, 0, 0.6);
    color: white;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 4px;
}

.mv-badge {
    position: absolute;
    top: 8px;
    left: 8px;
}

.mv-info {
    padding: 16px;
}

.mv-title {
    font-size: 14px;
    font-weight: 500;
    color: #303133;
    margin: 0 0 8px 0;
    line-height: 1.5;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.mv-artist {
    font-size: 12px;
    color: #909399;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 4px;
}

.pagination-container {
    display: flex;
    justify-content: center;
    margin-top: 40px;
    padding: 20px 0;
}

/deep/ .el-pagination {
    .btn-prev, .btn-next {
        background: #fff;
        border: 1px solid #dcdfe6;
        border-radius: 4px;
        
        &:hover {
            color: #c62f2f;
            border-color: #c62f2f;
        }
    }
    
    .el-pager li {
        background: #fff;
        border: 1px solid #dcdfe6;
        border-radius: 4px;
        margin: 0 4px;
        
        &.active {
            background: linear-gradient(135deg, #c62f2f, #ff6b6b);
            border-color: #c62f2f;
        }
        
        &:hover:not(.active) {
            color: #c62f2f;
        }
    }
}
</style>