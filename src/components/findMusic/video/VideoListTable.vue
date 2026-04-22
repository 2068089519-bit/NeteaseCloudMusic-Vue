<template>
    <el-container class="video-container">
        <el-header class="video-header">
            <div class="header-content">
                <span class="section-title">视频</span>
                <el-button type="danger" plain @click="showTagDialog" class="tag-btn">
                    <i class="el-icon-menu"></i> 全部分类
                </el-button>
            </div>

            <el-dialog title="视频分类" :visible.sync="tagDialogTableVisible" width="500px" center>
                <div class="tag-dialog-content">
                    <el-tag 
                        v-for="item in tags" 
                        @click="changeTag(item.id)" 
                        class="video-tag"
                        :key="item.id"
                        :type="item.id===queryInfo.id ? 'danger' : 'info'"
                        effect="plain">
                        {{item.name}}
                    </el-tag>
                </div>
            </el-dialog>
        </el-header>

        <el-main class="video-main">
            <!--加载状态-->
            <div v-if="loading" class="loading-container">
                <div class="loading-content">
                    <i class="el-icon-loading" style="font-size: 50px;color: #c62f2f;"></i>
                    <p class="loading-text">加载中...</p>
                </div>
            </div>
            <!--未登录提示-->
            <div v-else-if="!isLoggedIn" class="empty-container">
                <el-card class="empty-card">
                    <div slot="header">
                        <span>温馨提示</span>
                    </div>
                    <div class="empty-content">
                        <i class="el-icon-warning-outline" style="font-size: 64px;color: #E6A23C;"></i>
                        <p class="empty-title">需要登录后才能查看视频内容</p>
                        <p class="empty-desc">登录后即可享受精彩视频内容</p>
                        <el-button type="danger" size="large" @click="handleLogin">
                            <i class="el-icon-user"></i> 立即登录
                        </el-button>
                    </div>
                </el-card>
            </div>
            <!--空状态-->
            <div v-else-if="videoList.length === 0" class="empty-container">
                <el-card class="empty-card">
                    <div class="empty-content">
                        <i class="el-icon-video-camera" style="font-size: 64px;color: #909399;"></i>
                        <p class="empty-title">暂无视频内容</p>
                        <p class="empty-desc">请尝试切换其他分类或稍后再试</p>
                        <el-button type="primary" size="large" @click="getVideoList">
                            <i class="el-icon-refresh"></i> 重新加载
                        </el-button>
                    </div>
                </el-card>
            </div>
            <!--视频列表-->
            <div v-else class="video-list">
                <div 
                    v-for="(item,index) in videoList" 
                    class="video-card"
                    :key="index"
                    @click="toVideoPage(item.data.vid)">
                    <div class="video-cover">
                        <el-image 
                            :src="item.data.coverUrl" 
                            fit="cover"
                            class="cover-image">
                            <div slot="placeholder" class="image-slot">
                                <i class="el-icon-picture"></i>
                            </div>
                        </el-image>
                        <div class="play-overlay">
                            <i class="el-icon-video-play" style="font-size: 40px;color: white;"></i>
                        </div>
                        <div class="video-stats">
                            <span class="stat-item">
                                <i class="el-icon-view"></i>
                                {{formatPlayTime(item.data.playTime)}}
                            </span>
                            <span class="stat-item duration" v-if="item.data.durationms">
                                <i class="el-icon-time"></i>
                                {{formatDuration(item.data.durationms)}}
                            </span>
                        </div>
                    </div>
                    <div class="video-info">
                        <h3 class="video-title">{{item.data.title}}</h3>
                        <p class="video-creator" v-if="item.data.creator && item.data.creator.length > 0">
                            <i class="el-icon-user"></i>
                            {{item.data.creator[0].userName}}
                        </p>
                    </div>
                </div>
            </div>
            <!--分页-->
            <div v-if="videoList.length > 0" class="pagination-container">
                <el-pagination
                    background
                    layout="prev, pager, next"
                    :current-page="currentPage"
                    :page-size="8"
                    :total="totalCount"
                    @current-change="handleCurrentChange">
                </el-pagination>
            </div>
        </el-main>
    </el-container>
</template>

<script>
    export default {
        name: "VideoListTable",
        data() {
            return {
                tags: [],
                tagDialogTableVisible: false,
                queryInfo: {
                    id: 58100,
                    offset: 0
                },
                videoList: [],
                loading: true,
                isLoggedIn: false,
                currentPage: 1,
                totalCount: 0
            }
        },
        created() {
            this.checkLoginStatus()
            this.getVideoTags()
            this.getVideoList()
        },
        methods: {
            checkLoginStatus() {
                const userInfo = window.localStorage.getItem('currentUserInfo')
                this.isLoggedIn = userInfo !== null && userInfo !== 'null'
            },
            getVideoTags() {
                this.$http.get('/video/group/list').then(res => {
                    this.tags = res.data.data || []
                }).catch(err => {
                    console.error('获取视频标签失败:', err)
                    this.tags = []
                })
            },
            showTagDialog() {
                this.tagDialogTableVisible = true
            },
            handleLogin() {
                this.$root.$emit('openLoginDialog')
            },
            getVideoList() {
                this.checkLoginStatus()
                if (!this.isLoggedIn) {
                    this.loading = false
                    this.videoList = []
                    return
                }

                this.loading = true
                this.$http.get('/video/group', {params: this.queryInfo}).then(res => {
                    this.videoList = res.data.datas || []
                    this.totalCount = this.videoList.length * 10
                    this.loading = false
                }).catch(err => {
                    console.error('获取视频列表失败:', err)
                    this.videoList = []
                    this.loading = false
                })
            },
            toVideoPage(id) {
                this.$router.push('/videoPlay/' + id);
            },
            handleCurrentChange(newPage) {
                this.currentPage = newPage
                this.queryInfo.offset = (newPage - 1) * 8
                this.getVideoList()
            },
            changeTag(tagId) {
                this.queryInfo.id = tagId
                this.queryInfo.offset = 0
                this.currentPage = 1
                this.getVideoList()
                this.tagDialogTableVisible = false
            },
            formatPlayTime(playTime) {
                if (!playTime) return '0'
                if (playTime >= 10000) {
                    return (playTime / 10000).toFixed(0) + '万'
                }
                return playTime.toString()
            },
            formatDuration(ms) {
                if (!ms) return '00:00'
                const seconds = Math.floor(ms / 1000)
                const minutes = Math.floor(seconds / 60)
                const remainingSeconds = seconds % 60
                return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
            }
        }
    }
</script>

<style lang="less" scoped>
.video-container {
    margin-bottom: 55px;
    min-height: calc(100vh - 200px);
}

.video-header {
    background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%);
    border-bottom: 1px solid #e8e8e8;
    padding: 20px 0;
    height: auto !important;
}

.header-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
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

.tag-btn {
    border-radius: 20px;
    padding: 10px 20px;
}

.tag-dialog-content {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    padding: 10px 0;
}

.video-tag {
    cursor: pointer;
    padding: 8px 16px;
    border-radius: 20px;
    font-size: 14px;
    transition: all 0.3s ease;
    
    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }
}

.video-main {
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

.video-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 24px;
    padding: 10px 0;
}

.video-card {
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

.video-cover {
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
    
    .video-card:hover & {
        opacity: 1;
    }
}

.video-stats {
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

.video-info {
    padding: 16px;
}

.video-title {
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

.video-creator {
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